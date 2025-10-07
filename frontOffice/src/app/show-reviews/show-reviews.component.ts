import { Component, OnInit } from '@angular/core';
import { MatGridListModule } from '@angular/material/grid-list';
import { ReviewsService } from '../services/reviews.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-show-reviews',
  imports: [MatGridListModule, CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './show-reviews.component.html',
  styleUrl: './show-reviews.component.css',
})
export class ShowReviewsComponent {
  reviews: any[] = [];
  restaurantId: string = '';
  hasMore: boolean = false;
  ratings = [1, 2, 3, 4, 5];
  constructor(
    private reviewService: ReviewsService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.restaurantId = this.route.snapshot.paramMap.get('id')!;
    this.reviewService
      .getPreviewNextReviews(0, this.restaurantId)
      .subscribe((res) => {
        this.reviews.push(...res.Reviews);
        this.hasMore = res.hasMore;
      });

    this.reviewService.reviewCreatedNew.subscribe((newReview: any) => {
      this.reviews = [newReview, ...this.reviews];
    });
  }

  showMore() {
    this.reviewService
      .getPreviewNextReviews(this.reviews.length, this.restaurantId)
      .subscribe((value) => {
        this.reviews = [...this.reviews, ...value.Reviews];
        this.hasMore = value.hasMore;
      });
  }
}
