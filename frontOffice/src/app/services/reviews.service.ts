import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, switchMap } from 'rxjs';
import { Review as reviewModel } from '../../Models/reviewModel';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class ReviewsService {
  private apiUrl = 'http://localhost:3000/api/';
  private reviewCreated = new Subject<any>();
  reviewCreatedNew = this.reviewCreated.asObservable();
  review: reviewModel = {
    rating: 0,
    comment: '',
    restaurant: '',
    author: '',
    images: [],
  };

  ratings = [1, 2, 3, 4, 5];

  constructor(private http: HttpClient, private apiService: ApiService) {}

  getPreviewNextReviews(position: number, restId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/restaurant/${restId}/reviewsPreview`, {
      params: { position: position.toString() },
    });
  }

  createReview(newReview: any, selectedFiles: File[]) {
    if (!newReview.comment || newReview.rating < 1 || newReview.rating > 5) {
      alert('Please fill in all fields correctly.');
      return;
    }

    this.getUserCanMakeReview(newReview.restaurant).subscribe((canReview) => {
      if (!canReview) {
        alert(
          "Cannot create review since you don't have an order in this restaurant complete."
        );
        return;
      }

      let formData = new FormData();
      formData.append('comment', newReview.comment.toString());
      formData.append('rating', newReview.rating.toString());
      formData.append('restaurant', newReview.restaurant.toString());
      formData.append('author', newReview.author.toString());

      for (const file of selectedFiles) {
        formData.append('images[]', file);
      }

      selectedFiles = [];
      this.review.rating = 0;
      this.review.comment = '';
      this.review.images = [];
      this.review.restaurant = '';

      this.postReview(formData);
    });
  }

  getUserCanMakeReview(res: string): Observable<boolean> {
    return this.http
      .get<{ canReview: boolean }>(`${this.apiUrl}canUserMakeReview/${res}`)
      .pipe(
        switchMap(
          (response) =>
            new Observable<boolean>((observer) => {
              console.log('Resposta do servidor:', response);
              observer.next(response.canReview);
              observer.complete();
            })
        )
      );
  }

  postReview(newReview: FormData) {
    return this.http.post(this.apiUrl + 'createReview', newReview).subscribe({
      next: (res) => {
        this.reviewCreated.next(res);
        this.resetReview();
      },
      error: (err) => console.error('Erro ao criar review:', err),
    });
  }

  getUser(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/getUser`);
  }

  checkNewReviews(lastDate: Date): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/restaurant/68163228e445c1e3f48faabf/newReviews`,
      {
        params: { lastDate: lastDate.toString() },
      }
    );
  }

  resetReview() {
    this.review.rating = 0;
    this.review.images = [];
    this.review.comment = '';
  }

  deleteReview(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
