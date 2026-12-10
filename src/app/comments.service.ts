import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Comment {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  comment: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class CommentsService {
  private baseUrl = 'https://api.wrongfulssriconvictions.com';

  constructor(private http: HttpClient) {}

  getComments(): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.baseUrl}/api/comments`, {
      params: { target_type: 'page', target_id: 1 }
    });
  }

  postComment(payload: {
    firstName: string;
    lastName: string;
    email: string;
    comment: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/comments`, payload);
  }

  subscribeEmail(email: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/subscriptions`, {
      email,
      tags: ['newsletter', 'comments'],
      referer: '/#/comments'
    });
  }
}
