import { CommentService } from './comment-service';
import { LocalCommentStorage } from './local-comment-storage';

/** Where the browser keeps the comments. A new version starts an empty store. */
export const COMMENT_STORAGE_KEY = 'universal-comments-v3';

// Singleton instance of the comment service
let commentServiceInstance: CommentService | null = null;

export function getCommentService(): CommentService {
  if (!commentServiceInstance) {
    const storage = new LocalCommentStorage(COMMENT_STORAGE_KEY);
    commentServiceInstance = new CommentService(storage);
  }
  return commentServiceInstance;
}

// For testing purposes
export function resetCommentService(): void {
  commentServiceInstance = null;
}
