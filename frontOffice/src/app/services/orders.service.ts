import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class OrderServiceService {
  urlApi = 'http://localhost:3000/api/';
  constructor(private http: HttpClient, private apiService: ApiService) {}

  getRestaurants(): Observable<any> {
    return this.http.get(`${this.urlApi}restaurantsOrderedByUser`);
  }

  getOrder(orderId: string): Observable<any> {
    return this.http.get(`${this.urlApi}order/${orderId}`);
  }
  
  getOrders(res:string, direction:string, statePayment:string, from?:Date, to?:Date): Observable<any> {
    const params: any = {
      rest: res,
      direction: direction,
      statePayment: statePayment,
    };

    if (from) {
      params.from = from.toISOString();
    }

    if (to) {
      params.to = to.toISOString();
    }

    return this.apiService.getUser().pipe(
      switchMap((data: any) => {
        const userId = data._id;
        return this.http.get(`${this.urlApi}user/orders`, { params });
      })
    );
  }

  canCancelOrder(orderDate: string): boolean {
    const date = new Date(orderDate);
    const diffMinutes = (Date.now() - date.getTime()) / (1000 * 60);
    return diffMinutes < 5;
  }

  cancelOrder(orderId: number, orderDate: any): Observable<any> {
    if (!this.canCancelOrder(orderDate)) {
      return new Observable((observer) => {
        observer.error(new Error('Cannot cancel order after 3 minutes'));
        observer.complete();
      });
    }

    return this.http.post(`${this.urlApi}order/${orderId}`, {
      state: 'cancel',
    });
  }
}
