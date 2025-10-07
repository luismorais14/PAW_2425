import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private url = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getRestaurantById(id: string) {
    return this.http.get(`${this.url}/restaurant/${id}`);
  }

  getMealById(id: string, mealID: string) {
    return this.http.get(`${this.url}/restaurant/${id}/meal/${mealID}`);
  }

  addMealToCart(mealData: {
    idUser: string;
    idMeal: string;
    quantity: number;
    name: string;
    idRestaurant: string;
  }) {
    return this.http.post('http://localhost:3000/api/addToCart', mealData);
  }

  getCartByID(id: string) {
    return this.http.get(`${this.url}/listCart/${id}`);
  }

  removeCartByID(id: string) {
    return this.http.post(`${this.url}/removeCart/${id}`, { id });
  }

  removeItem(data: { idUser: string; idMeal: string }) {
    return this.http.post('http://localhost:3000/api/deleteItem', data);
  }

  getRestaurants() {
    return this.http.get('http://localhost:3000/api/getRestaurants');
  }

  getOrderPage(userId: string) {
    console.log(userId);
    return this.http.get(`http://localhost:3000/api/orderCreate`, {
      params: { idUser: userId },
    });
  }

  finishOrder(data: {
    idUser: string;
    idRestaurant: string;
    items: [];
    price: number;
    paymentMethod: string;
    deliveryMethod: string;
  }) {
    return this.http.post('http://localhost:3000/api/finishOrder', data);
  }

  getUser() {
    return this.http.get('http://localhost:3000/api/getUser');
  }

  deleteUser(userId: string) {
    return this.http.post('http://localhost:3000/api/deleteUser', {
      id: userId,
    });
  }

  resetPassword(userId: string, newPassword: string, currentPassword: string) {
    return this.http.post('http://localhost:3000/api/resetPassword', {
      userId: userId,
      currentPassword: currentPassword,
      newPassword: newPassword,
    });
  }

  updateUser(userId: string, newFields: any) {
    return this.http.post('http://localhost:3000/api/updateUser', {
      id: userId,
      newFields: newFields,
    });
  }
}
