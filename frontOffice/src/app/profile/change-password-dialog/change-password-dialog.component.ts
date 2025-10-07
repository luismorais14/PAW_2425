import { Component, Inject } from '@angular/core';
import {
  FormControl,
  FormGroupDirective,
  FormsModule,
  NgForm,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogTitle,
  MatDialogContent,
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ErrorStateMatcher } from '@angular/material/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-change-password-dialog',
  templateUrl: 'change-password-dialog.component.html',
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogActions,
    MatDialogClose,
    MatDialogTitle,
    MatDialogContent,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
})
export class DialogChangePasswordDialogComponent {
  hideCurrent = true;
  hideNew = true;
  hideConfirm = true;
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordMismatch = false;
  passwordControl = new FormControl('', [Validators.required]);

  matcher = new MyErrorStateMatcher();

  constructor(
    private dialogRef: MatDialogRef<DialogChangePasswordDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private apiService: ApiService
  ) {}

  onPasswordInput() {
    this.passwordMismatch =
      this.newPassword !== '' &&
      this.confirmPassword !== '' &&
      this.newPassword !== this.confirmPassword;
  }

  changePassword() {
    this.passwordMismatch = this.newPassword !== this.confirmPassword;
    if (this.passwordMismatch) {
      return;
    }

    this.apiService
      .resetPassword(this.data.user._id, this.newPassword, this.currentPassword)
      .subscribe({
        next: (response) => {
          console.log('Password changed successfully:', response);
          window.location.reload();
        },
        error: (error) => {
          console.error('Error changing password:', error);
          alert('Error changing password. Please try again later.');
          window.location.reload();
        },
      });

    this.dialogRef.close({ changed: true });
  }
}

export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(
    control: FormControl | null,
    form: FormGroupDirective | NgForm | null
  ): boolean {
    const isSubmitted = form && form.submitted;
    return !!(
      control &&
      control.invalid &&
      (control.dirty || control.touched || isSubmitted)
    );
  }
}
