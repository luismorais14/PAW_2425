import { Component, Input } from '@angular/core';
import { ApiService } from '../services/api.service';
import { CommonModule } from '@angular/common';
import { CartService } from '../services/cart.service';
import { Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  private countdownInterval: any;
  public cartItems: any[] = [];
  public totalOrder: number = 0;
  public cartItemCount: number = 0;
  public user: any;
  public isAuth: boolean;

  constructor(
    private apiService: ApiService,
    private cartService: CartService,
    private router: Router
  ) {
    this.isAuth = localStorage.length >= 1;
  }

  ngOnInit(): void {
    this.apiService.getUser().subscribe({
      next: (data: any) => {
        this.user = data;
        this.cartService.loadItemNumber(data._id);
      },
    });

    this.cartService.cartItemCount$.subscribe((count) => {
      this.cartItemCount = count;
    });
  }

  loadCart() {
    this.apiService.getCartByID(this.user._id).subscribe({
      next: (data: any) => {
        this.cartItems = data.meals;

        this.totalOrder = 0;

        this.cartItems.forEach((item) => {
          console.log(this.totalOrder);
          if (item.notUseMultiply === 'on') {
            this.totalOrder += item.price * item.quantity;
          } else {
            let pricePerHalf = item.price;
            let priceFull = pricePerHalf * item.multiply;
            let quantity = item.quantity / 0.5;

            while (quantity > 0) {
              if (quantity >= 2) {
                this.totalOrder += priceFull;
                quantity -= 2;
              } else {
                this.totalOrder += pricePerHalf;
                quantity -= 1;
              }
            }
          }
        });

        if (this.cartItems.length > 0) {
          this.countDown(data.cart);
        }
      },
      error: (err) => {
        console.error('Error listing cart:', err);
      },
    });
  }

  removeCart() {
    this.apiService.removeCartByID(this.user._id).subscribe({
      next: (data: any) => {
        this.cartItems = [];
        this.totalOrder = 0;

        this.cartService.updateCartItemcount(0);
      },
      error: (err) => {
        console.error('Error deleting cart:', err);
      },
    });
  }

  removeItem(meal: any): Observable<void> {
    return new Observable((observer) => {
      const data = {
        idUser: this.user._id,
        idMeal: meal._id,
      };

      this.apiService.removeItem(data).subscribe({
        next: (res: any) => {
          const index = this.cartItems.findIndex(
            (item) => item._id == data.idMeal
          );

          if (index === -1) {
            observer.error('Item não encontrado no carrinho');
            return;
          }

          console.log(this.totalOrder);

          if (meal.notUseMultiply === 'off') {
            if (this.cartItems[index].quantity - 0.5 === 0) {
              console.log(this.totalOrder);
              this.cartItems.splice(index, 1);
            } else {
              this.cartItems[index].quantity -= 0.5;
            }
          } else {
            if (this.cartItems[index].quantity - 1 === 0) {
              console.log(this.totalOrder);
              this.cartItems.splice(index, 1);
            } else {
              this.cartItems[index].quantity -= 1;
            }
          }

          this.cartService.loadItemNumber(this.user._id);

          if (this.cartItems.length === 0) {
            this.removeCart();
          }

          observer.next();
          observer.complete();
        },
        error: (err) => {
          console.log('Error removing item', err);
          observer.error(err);
        },
      });
    });
  }

  decreaseProduct(item: any) {
    const index = this.cartItems.findIndex((i) => i._id === item._id);

    let price = this.cartItems[index].price;
    let cartQuantity = this.cartItems.length;

    if (index !== -1) {
      this.removeItem(item).subscribe({
        next: () => {
          if (cartQuantity > this.cartItems.length) {
            this.totalOrder -= price;
            return;
          }
          if (item.notUseMultiply === 'on') {
            this.totalOrder -= this.cartItems[index].price;
          } else {
            let pricePerHalf = this.cartItems[index].price;
            let priceFull = pricePerHalf * item.multiply;
            let quantityFull = this.cartItems[index].quantity / 0.5;
            let quantity = quantityFull + 1;

            while (quantity > 0) {
              if (quantity >= 2) {
                this.totalOrder -= priceFull;
                quantity -= 2;
              } else {
                this.totalOrder -= pricePerHalf;
                quantity -= 1;
              }
            }

            while (quantityFull > 0) {
              if (quantityFull >= 2) {
                this.totalOrder += priceFull;
                quantityFull -= 2;
              } else {
                this.totalOrder += pricePerHalf;
                quantityFull -= 1;
              }
            }
          }
        },
      });
    }
    console.log(item.quantity);
  }

  increaseProduct(item: any) {
    const index = this.cartItems.findIndex((i) => i._id === item._id);

    if (this.cartItems[index]) {
      const step = item.notUseMultiply === 'off' ? 0.5 : 1;
      this.cartItems[index].quantity += step;

      if (item.notUseMultiply === 'on') {
        this.totalOrder += item.price;
      } else {
        let pricePerHalf = item.price;
        let priceFull = pricePerHalf * item.multiply;
        let quantityFull = item.quantity / 0.5;
        let quantity = quantityFull - 1;

        while (quantity > 0) {
          if (quantity >= 2) {
            this.totalOrder -= priceFull;
            quantity -= 2;
          } else {
            this.totalOrder -= pricePerHalf;
            quantity -= 1;
          }
        }

        while (quantityFull > 0) {
          if (quantityFull >= 2) {
            this.totalOrder += priceFull;
            quantityFull -= 2;
          } else {
            this.totalOrder += pricePerHalf;
            quantityFull -= 1;
          }
        }
      }

      this.cartService.addToCart(this.cartItems[index], '', this.user._id);
    }
  }

  countDown(card: any) {
    const countDownStart = new Date(card.creationDate);
    const countDownEnd = new Date(countDownStart.getTime() + 10 * 60 * 1000);

    this.clearCountdown();

    this.countdownInterval = setInterval(() => {
      const now = new Date().getTime();
      const distance = countDownEnd.getTime() - now;

      if (distance <= 0) {
        const minEl = document.getElementById('minutes');
        const secEl = document.getElementById('seconds');

        if (minEl) {
          minEl.textContent = '00';
        }

        if (secEl) {
          secEl.textContent = '00';
        }

        this.clearCountdown();
        this.removeCart();

        return;
      }

      const minutes = Math.floor(distance / 1000 / 60);
      const seconds = Math.floor((distance / 1000) % 60);

      const minEl = document.getElementById('minutes');
      const secEl = document.getElementById('seconds');

      if (minEl) minEl.textContent = String(minutes).padStart(2, '0');
      if (secEl) secEl.textContent = String(seconds).padStart(2, '0');
    }, 1000);
  }

  clearCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }

    const minEl = document.getElementById('minutes');
    const secEl = document.getElementById('seconds');
    if (minEl) minEl.textContent = '00';
    if (secEl) secEl.textContent = '00';
  }

  getUserName() {
    this.apiService.getUser().subscribe({
      next: (data: any) => {
        return data.user;
      },
      error: (err) => {
        console.error('Error getting user:', err);
      },
    });
  }

  getHomePage() {
    this.router.navigate(['/home']);
  }

  logout() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
