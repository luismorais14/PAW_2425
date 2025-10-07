import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatInputModule } from '@angular/material/input';
import { ReviewsService } from '../services/reviews.service';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-reviews',
  imports: [
    CommonModule,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    TextFieldModule,
    MatButtonModule,
  ],
  templateUrl: './reviewsInsert.component.html',
  styleUrl: './reviewsInsert.component.css',
})
export class ReviewsComponent {
  showButtons = false;
  review: any;
  selectedImage: File[] = [];
  currentImageIndex: number = 0;
  private restaurantId!: String;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private router: Router,
    private http: HttpClient,
    private reviewsService: ReviewsService
  ) {
    this.review = this.reviewsService.review;
  }

  ngOnInit() {
    this.review.restaurant = this.route.snapshot.paramMap.get('id')!;
  }

  ratings = [1, 2, 3, 4, 5];
  selectedRating: number = 0;

  Submit() {
    let selectedFiles = this.selectedImage;
    console.log(this.selectedImage.length);
    if (this.selectedImage.length > 3) {
      alert('Can not send more than 3 images');
    }

    if (this.review.restaurant != null) {
      this.apiService.getUser().subscribe((user: any) => {
        this.review.user = user._id;
        this.review.author = user.name;
        this.selectedImage = [];
        this.reviewsService.createReview(this.review, selectedFiles);
        this.showButtons = false;
      });
    }
  }

  onTextareaBlur() {
    if (this.review.comment.length > 0) return;
    this.showButtons = false;
  }

  onImageSelected(event: any) {
    this.showButtons = true;
    const file = event.target.files[0];
    if (file && this.selectedImage.length < 3) {
      this.selectedImage.push(file);
    }
  }

  getImageUrl(file: File): string {
    return URL.createObjectURL(file);
  }

  reset() {
    console.log(this.review);
    this.review.comment = '';
    this.selectedImage = [];
    this.showButtons = false;
  }

  selectRating(rating: number) {
    this.review.rating = rating;
  }

  previousImage() {
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
    }
  }

  nextImage() {
    if (this.currentImageIndex < this.selectedImage.length - 1) {
      this.currentImageIndex++;
    }
  }

  removeImage(index: number) {
    this.selectedImage.splice(index, 1);

    if (this.currentImageIndex >= this.selectedImage.length) {
      this.currentImageIndex = this.selectedImage.length - 1;
    }

    if (this.selectedImage.length === 0) {
      this.showButtons = false;
      this.selectedImage = [];
      this.currentImageIndex = 0;
    }
  }
}
