import { animateTo, parseDuration, stopAnimations } from '../../utility/animate.js';
import { getAnimation, setDefaultAnimation } from '../../utility/animation-registry.js';
import { Elena } from '@elenajs/core';
import { waitForEvent } from '../../utility/event.js';
import { PpPopup } from '../popup/popup.js';

let tooltipCount = 0;

// Skip-delay state, shared by every tooltip on the page. It covers only
// tooltips that hover opened: one of those is on screen at a time, and while
// one is open, or for `--skip-delay` after the last one started hiding, a
// hovered neighbour shows without `--show-delay`. Tooltips opened by focus,
// click or code neither skip their neighbours' delay nor get replaced.
const onScreen = new Set<PpTooltip>();
let lastHideAt = -Infinity;

/**
 * @summary Tooltips display additional information based on a specific action.
 * @status draft
 * @since 0.1
 *
 * @dependency pp-popup
 *
 * The author's first child is the tooltip's
 * target; the element builds the `pp-popup` + body it owns imperatively once
 * and writes the `content` attribute into the body as text. No template —
 * reactive updates push configuration onto the owned popup in `updated()`.
 * The target is described by the body through `aria-describedby`, so the note
 * is read on focus whether or not the tooltip is showing. A disabled tooltip
 * describes nothing, and a replaced target is described in its place.
 * Styles: `src/styles/tooltip.css`.
 *
 * @event pp-show - Emitted when the tooltip begins to show.
 * @event pp-after-show - Emitted after the tooltip has shown and all animations are complete.
 * @event pp-hide - Emitted when the tooltip begins to hide.
 * @event pp-after-hide - Emitted after the tooltip has hidden and all animations are complete.
 *
 * @cssproperty --max-width - The maximum width of the tooltip before its content will wrap.
 * @cssproperty --hide-delay - The amount of time to wait before hiding the tooltip when hovering.
 * @cssproperty --show-delay - The amount of time to wait before showing the tooltip when hovering.
 * @cssproperty --skip-delay - How long after a tooltip hides that hovering another one shows it without `--show-delay`.
 *
 * @animation tooltip.show - The animation to use when showing the tooltip.
 * @animation tooltip.hide - The animation to use when hiding the tooltip.
 */
export class PpTooltip extends Elena(HTMLElement) {
  static tagName = 'pp-tooltip';

  static dependencies = { 'pp-popup': PpPopup };

  static props = [
    'content',
    'placement',
    'disabled',
    'distance',
    'open',
    'skidding',
    'trigger',
    'hoist',
  ];

  content = '';

  placement:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end' = 'top';

  disabled = false;
  distance = 8;
  open = false;
  skidding = 0;
  trigger = 'hover focus';
  hoist = false;

  private hoverTimeout!: number;
  /** Set when a neighbour replaces this tooltip, so it hides without its fade. */
  private cutHide = false;
  /** Whether hover opened the tooltip, which puts it under the skip-delay rule. */
  private viaHover = false;
  private closeWatcher: CloseWatcher | null = null;

  /** The owned subtree, built once on first connect. */
  private popup!: PpPopup;
  private body!: HTMLElement;

  /** The element whose `aria-describedby` currently holds the body's id. */
  private described: HTMLElement | null = null;
  private targetObserver = new MutationObserver(() => this.syncTarget());

  // Elena's updated() carries no changed-props map; previous values live here,
  // seeded in firstUpdated() so handlers only run on later changes.
  private prevOpen?: boolean;
  private prevDisabled?: boolean;
  private prevPlacementKey?: string;

  /** The author's target element: the first element child the component doesn't own. */
  get target(): HTMLElement | null {
    return (
      ([...this.children] as HTMLElement[]).find((el) => el.tagName.toLowerCase() !== 'pp-popup') ??
      null
    );
  }

  connectedCallback() {
    this.buildOwnedSubtree();
    super.connectedCallback();
    this.syncTarget();
    this.targetObserver.observe(this, { childList: true });
    this.addEventListener('blur', this.handleBlur, true);
    this.addEventListener('focus', this.handleFocus, true);
    this.addEventListener('click', this.handleClick);
    this.addEventListener('mouseover', this.handleMouseOver);
    this.addEventListener('mouseout', this.handleMouseOut);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.targetObserver.disconnect();
    this.undescribe();
    this.removeEventListener('blur', this.handleBlur, true);
    this.removeEventListener('focus', this.handleFocus, true);
    this.removeEventListener('click', this.handleClick);
    this.removeEventListener('mouseover', this.handleMouseOver);
    this.removeEventListener('mouseout', this.handleMouseOut);
    // Cleanup this event in case the tooltip is removed while open
    clearTimeout(this.hoverTimeout);
    onScreen.delete(this);
    this.closeWatcher?.destroy();
    document.removeEventListener('keydown', this.handleDocumentKeyDown);
  }

  private buildOwnedSubtree() {
    if (this.popup) return;
    this.body = document.createElement('div');
    this.body.id = `pp-tooltip-${++tooltipCount}`;
    this.body.className = 'tooltip__body';
    this.body.setAttribute('role', 'tooltip');
    this.body.hidden = true;
    this.popup = document.createElement('pp-popup') as PpPopup;
    this.popup.append(this.body);
    this.append(this.popup);
  }

  /**
   * Points the popup at the current target and adds the body to the target's
   * `aria-describedby`, keeping any ids the author set. Runs on connect, on
   * every update, and whenever the children change.
   */
  private syncTarget() {
    const target = this.target;
    if (this.popup.anchor !== (target ?? '')) this.popup.anchor = target ?? '';
    const next = this.disabled ? null : target;
    if (next === this.described) return;
    this.undescribe();
    if (!next) return;
    const ids = (next.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    if (!ids.includes(this.body.id)) {
      next.setAttribute('aria-describedby', [...ids, this.body.id].join(' '));
    }
    this.described = next;
  }

  private undescribe() {
    const target = this.described;
    this.described = null;
    if (!target) return;
    const ids = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((id) => id && id !== this.body.id);
    if (ids.length) target.setAttribute('aria-describedby', ids.join(' '));
    else target.removeAttribute('aria-describedby');
  }

  firstUpdated() {
    this.body.hidden = !this.open;
    this.syncTarget();
    this.prevOpen = this.open;
    this.prevDisabled = this.disabled;

    // If the tooltip is visible on init, update its position
    if (this.open) {
      this.popup.active = true;
      this.popup.reposition();
    }
  }

  updated() {
    const popup = this.popup;
    if (!popup) return;

    popup.placement = this.placement;
    popup.distance = this.distance;
    popup.skidding = this.skidding;
    popup.strategy = this.hoist ? 'fixed' : 'absolute';
    popup.flip = true;
    popup.shift = true;

    if (this.body.textContent !== this.content) this.body.textContent = this.content;
    this.syncTarget();

    if (this.prevDisabled !== undefined && this.prevDisabled !== this.disabled) {
      this.prevDisabled = this.disabled;
      if (this.disabled && this.open) {
        this.hide();
      }
    }

    if (this.prevOpen !== undefined && this.prevOpen !== this.open) {
      this.prevOpen = this.open;
      this.handleOpenChange();
    }

    const placementKey = `${this.content}|${this.distance}|${this.hoist}|${this.placement}|${this.skidding}`;
    if (this.prevPlacementKey !== undefined && this.prevPlacementKey !== placementKey) {
      popup.reposition();
    }
    this.prevPlacementKey = placementKey;
  }

  private handleBlur = () => {
    if (this.hasTrigger('focus')) {
      this.hide();
    }
  };

  private handleClick = () => {
    if (this.hasTrigger('click')) {
      if (this.open) {
        this.hide();
      } else {
        this.show();
      }
    }
  };

  private handleFocus = () => {
    if (this.hasTrigger('focus')) {
      this.show();
    }
  };

  private handleDocumentKeyDown = (event: KeyboardEvent) => {
    // Pressing escape when a tooltip is open should dismiss it
    if (event.key === 'Escape') {
      event.stopPropagation();
      this.hide();
    }
  };

  private handleMouseOver = () => {
    if (this.hasTrigger('hover')) {
      clearTimeout(this.hoverTimeout);
      if (this.isWarm()) {
        this.showByHover();
        return;
      }
      const delay = parseDuration(getComputedStyle(this).getPropertyValue('--show-delay'));
      this.hoverTimeout = window.setTimeout(() => this.showByHover(), delay);
    }
  };

  private showByHover() {
    if (this.open) return;
    this.viaHover = true;
    this.show();
  }

  /** Whether another hover tooltip is open or hid within the skip window. */
  private isWarm() {
    for (const other of onScreen) if (other !== this && other.open) return true;
    const skip = parseDuration(getComputedStyle(this).getPropertyValue('--skip-delay'));
    return performance.now() - lastHideAt < skip;
  }

  /** Removes this tooltip at once because another one is taking its place. */
  private cutOff() {
    clearTimeout(this.hoverTimeout);
    this.cutHide = true;
    if (this.open) this.hide();
    else stopAnimations(this.popup);
  }

  private handleMouseOut = () => {
    if (this.hasTrigger('hover')) {
      const delay = parseDuration(getComputedStyle(this).getPropertyValue('--hide-delay'));
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = window.setTimeout(() => this.hide(), delay);
    }
  };

  private hasTrigger(triggerType: string) {
    const triggers = this.trigger.split(' ');
    return triggers.includes(triggerType);
  }

  private async handleOpenChange() {
    if (this.open) {
      if (this.disabled) {
        return;
      }

      // Show
      this.dispatchEvent(
        new CustomEvent('pp-show', { bubbles: true, cancelable: false, composed: true }),
      );
      if ('CloseWatcher' in window) {
        this.closeWatcher?.destroy();
        this.closeWatcher = new CloseWatcher();
        this.closeWatcher.onclose = () => {
          this.hide();
        };
      } else {
        document.addEventListener('keydown', this.handleDocumentKeyDown);
      }

      // One hover tooltip at a time: whichever was showing or fading goes at
      // once.
      this.cutHide = false;
      if (this.viaHover) {
        for (const other of onScreen) if (other !== this) other.cutOff();
        onScreen.add(this);
      }

      // The animations run on the popup, so that is where a running hide is
      // cancelled.
      await stopAnimations(this.popup);
      this.body.hidden = false;
      this.popup.active = true;
      const { keyframes, options } = getAnimation('tooltip.show');
      await animateTo(this.popup, keyframes, options);
      // Hidden while showing: the hide branch owns the popup now.
      if (!this.open) return;
      this.popup.reposition();
      this.dispatchEvent(
        new CustomEvent('pp-after-show', { bubbles: true, cancelable: false, composed: true }),
      );
    } else {
      // Hide
      this.dispatchEvent(
        new CustomEvent('pp-hide', { bubbles: true, cancelable: false, composed: true }),
      );
      this.closeWatcher?.destroy();
      document.removeEventListener('keydown', this.handleDocumentKeyDown);

      if (this.viaHover) lastHideAt = performance.now();

      await stopAnimations(this.popup);
      // Reopened while the show animation was being cancelled.
      if (this.open) return;
      if (!this.cutHide) {
        const { keyframes, options } = getAnimation('tooltip.hide');
        await animateTo(this.popup, keyframes, options);
      }
      this.cutHide = false;
      // Reopened while fading: the show branch has cancelled this animation
      // and owns the popup now.
      if (this.open) return;
      onScreen.delete(this);
      this.viaHover = false;
      this.popup.active = false;
      this.body.hidden = true;
      this.dispatchEvent(
        new CustomEvent('pp-after-hide', { bubbles: true, cancelable: false, composed: true }),
      );
    }
  }

  /** Shows the tooltip. */
  async show() {
    if (this.open) {
      return undefined;
    }

    // A cut-off undone before it ran must not take the fade from a later hide.
    this.cutHide = false;
    this.open = true;
    return waitForEvent(this, 'pp-after-show');
  }

  /** Hides the tooltip */
  async hide() {
    if (!this.open) {
      return undefined;
    }

    this.open = false;
    return waitForEvent(this, 'pp-after-hide');
  }
}

// Showing is hover feedback, so it lands at once; only hiding animates.
setDefaultAnimation('tooltip.show', {
  keyframes: [
    { opacity: 1, scale: 1 },
    { opacity: 1, scale: 1 },
  ],
  options: { duration: 0 },
});

setDefaultAnimation('tooltip.hide', {
  keyframes: [
    { opacity: 1, scale: 1 },
    { opacity: 0, scale: 0.8 },
  ],
  options: { duration: 150, easing: 'ease' },
});

declare global {
  interface HTMLElementTagNameMap {
    'pp-tooltip': PpTooltip;
  }
}
