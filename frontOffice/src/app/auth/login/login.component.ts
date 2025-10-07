import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthRestServiceService } from '../../services/auth-rest-service.service';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  email: string;
  password: string;
  loginErrorMessage: string = '';

  constructor(
    private router: Router,
    private authService: AuthRestServiceService
  ) {
    this.email = '';
    this.password = '';
  }

  ngOnInit(): void { }

  login(): void {
    this.authService.login(this.email, this.password).subscribe({
      next: (user: any) => {
        if (user?.token) {
          localStorage.setItem('currentUser', JSON.stringify(user));
          this.router.navigate(['/home']);
        } else {
          alert('Credenciais inválidas. Por favor, tente novamente.');
        }
      },
      error: (err) => {
        if (err.status === 403) {
          this.loginErrorMessage = err.error.error;
        } else {
          this.loginErrorMessage = "Error login!"
        }
      }
    });
  }

}
