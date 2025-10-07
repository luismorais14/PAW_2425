import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private cartItemCountSource = new BehaviorSubject<number>(0);
  cartItemCount$ = this.cartItemCountSource.asObservable();

  constructor(private apiService: ApiService) {}

  loadItemNumber(userID: string) {
    this.apiService.getCartByID(userID).subscribe({
      next: (data: any) => {
        let newValue = 0;

        if (data.cart.items != undefined) {
          data.cart.items.forEach((item: any) => {
            newValue += item.quantity;
          });
        }

        this.cartItemCountSource.next(newValue);
      },
      error: (err) => {
        console.error('Error getting cart:', err);
      },
    });
  }

  updateCartItemcount(count: number): void {
    this.cartItemCountSource.next(count);
  }

  incrementCartItemCount(): void {
    this.cartItemCountSource.next(this.cartItemCountSource.value + 1);
  }

  decrementCartItemCount(): void {
    this.cartItemCountSource.next(this.cartItemCountSource.value - 1);
  }

  addToCart(meal: any, restaurantId: string, idUser: string) {
    const data = {
      idUser: idUser,
      idMeal: meal._id,
      quantity: 1,
      unit: true,
      price: meal.price,
      multiply: meal.multiply,
      name: meal.name,
      idRestaurant: restaurantId,
    };

    if (meal.notUseMultiply == 'off') {
      data.quantity = 0.5;
      data.unit = false;
    }

    this.apiService.addMealToCart(data).subscribe({
      next: (res) => {
        console.log('Added to cart:', res);
        this.incrementCartItemCount();
      },
      error: (err) => {
        console.error('Error adding:', err);
      },
    });
  }
}
