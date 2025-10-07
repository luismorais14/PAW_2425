import { Routes } from '@angular/router';
import { ShowRestaurantComponent } from './restaurants/show-restaurant/show-restaurant.component';
import { ReviewsComponent } from './reviewsInsert/reviewsInsert.component';
import { ShowReviewsComponent } from './show-reviews/show-reviews.component';
import { ShowMealsComponent } from './restaurants/show-meals/show-meals.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { HomeComponent } from './home/home/home.component';
import { AuthGuardGuard } from './guards/auth-guard.guard';
import { CreateOrderComponent } from './user-orders/create-order/create-order.component';
import { noAuthGuard } from './guards/no-auth-guard.guard';
import { ViewOrderComponent } from './view-order/view-order.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'restaurant/:id',
    component: ShowRestaurantComponent,
    title: 'Restaurant Information',
  },
  {
    path: 'restaurant/:id/meal/:idMeal',
    component: ShowMealsComponent,
    title: 'Meal Information',
  },
  {
    path: 'login',
    component: LoginComponent,
    title: 'Login',
    canActivate: [noAuthGuard],
  },
  {
    path: 'register',
    component: RegisterComponent,
    title: 'Register',
    canActivate: [noAuthGuard],
  },
  {
    path: 'home',
    component: HomeComponent,
    title: 'Home',
  },
  {
    path: 'order',
    component: CreateOrderComponent,
    title: 'My Order',
    canActivate: [AuthGuardGuard],
  },
  {
    path: 'Me/MyOrders',
    loadComponent: () =>
      import('./user-orders/user-orders.component').then(
        (m) => m.UserOrdersComponent
      ),
    title: 'User Orders',
    canActivate: [AuthGuardGuard],
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./profile/profile.component').then((m) => m.ProfileComponent),
  },
  {
    path: 'reviews',
    loadComponent: () =>
      import('./view-order/view-order.component').then((m) => m.ViewOrderComponent),
    title: 'View Order',
  },
  {
    path: 'orderView/:id',
    component: ViewOrderComponent,
    title: 'View Order Details',
  }
];
