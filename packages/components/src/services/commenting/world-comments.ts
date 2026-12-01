import { comments } from '@shared/data';
import { COMMENT_STORAGE_KEY, getCommentService } from './core/comment-service-instance';
import { EntityPointer } from './core/entity-pointer';

// Kept per version of the store, so a new, empty store imports them again.
const IMPORTED = `${COMMENT_STORAGE_KEY}:world-imported`;

/** Brings the world's comments into the comment service, once per browser, so a
    thread the actor changes or deletes stays as they left it. */
export async function importWorldComments(): Promise<void> {
  if (localStorage.getItem(IMPORTED) === 'true') return;
  try {
    await getCommentService().importComments(
      comments.map((comment) => ({
        id: comment.id,
        pointer: new EntityPointer(comment.entityType, comment.entityId),
        content: comment.content,
        authorId: comment.authorId,
        createdAt: new Date(comment.timestamp),
        resolved: comment.status === 'resolved',
        ...(comment.replyTo ? { parentId: comment.replyTo } : {}),
      })),
    );
    localStorage.setItem(IMPORTED, 'true');
  } catch (error) {
    console.error("Failed to import the world's comments:", error);
  }
}

/** Removes every comment, the actor's own too, and lets the world's be imported again. */
export async function clearWorldComments(): Promise<void> {
  await getCommentService().clearAll();
  localStorage.removeItem(IMPORTED);
}
