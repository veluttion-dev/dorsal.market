import { CreateReviewInput, Review, ReviewPage } from '@dorsal/schemas';
import type { HttpClient } from '../http';
import type { ReviewsPort } from '../ports';

const REVIEWS_PAGE_SIZE = 100;

export class ReviewsHttpAdapter implements ReviewsPort {
  constructor(private http: HttpClient) {}

  async create(input: CreateReviewInput): Promise<Review> {
    return Review.parse(
      await this.http.post('api/v1/reviews', { body: CreateReviewInput.parse(input) }),
    );
  }

  /**
   * Reseñas recibidas por un usuario. El back las muestra a todos, pero el comentario solo llega si el
   * token es el del propio usuario valorado (comentarios privados): por eso se envía el token siempre.
   */
  async listForUser(userId: string): Promise<Review[]> {
    const page = ReviewPage.parse(
      await this.http.get(`api/v1/users/${userId}/reviews`, {
        query: { page: 1, page_size: REVIEWS_PAGE_SIZE },
      }),
    );
    return page.items;
  }
}
