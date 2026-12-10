import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommentsService, Comment } from '../comments.service';

@Component({
  selector: 'app-comments',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.sass']
})
export class CommentsComponent implements OnInit {
  formGroup!: FormGroup;
  comments: Comment[] = [];
  submitting = false;
  message = '';

  constructor(
    private fb: FormBuilder,
    private commentsService: CommentsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.formGroup = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      comment: ['', [Validators.required, Validators.minLength(5)]],
    });

    this.loadComments();
  }

  loadComments(): void {
    this.commentsService.getComments().subscribe({
      next: (items) => {
        this.comments = items;
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Failed to load comments', err),
    });
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.submitting = true;
    this.message = '';

    this.commentsService.postComment(this.formGroup.value).subscribe({
      next: () => {
        this.message = 'Thank you for your comment!';
        this.formGroup.reset();
        this.submitting = false;
        this.cdr.markForCheck();
        this.loadComments();
      },
      error: (err) => {
        console.error(err);
        this.message = 'There was an error submitting your comment.';
        this.submitting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
