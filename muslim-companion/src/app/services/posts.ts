import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, tap, map, switchMap } from 'rxjs/operators';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class PostProvider {

  httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  };

 
  constructor(private httpClient: HttpClient) { }

  login(credentials): Observable<any> {
    return this.httpClient.post(`${environment.api.POSTS_URL}/users/login`, credentials, this.httpOptions)
      .pipe(
        catchError(this.handleError('Error occured'))
      ); 
  }

  register(credentials): Observable<any> {
    return this.httpClient.post(`${environment.api.POSTS_URL}/users/register`, credentials, this.httpOptions)
      .pipe(
        catchError(this.handleError('Error occured'))
      );
  }

  getUser(id): Observable<any> {
    return this.httpClient.get(`${environment.api.POSTS_URL}/users/` + id)
      .pipe(
        tap(_ => console.log(`User fetched: ${id}`)),
        catchError(this.handleError(`Get user id=${id}`))
      );
  }

  updateUser(id, credentials): Observable<any> {
    return this.httpClient.put(`${environment.api.POSTS_URL}/users/` + id, credentials, this.httpOptions)
      .pipe(
        tap(_ => console.log(`User updated: ${id}`)),
        catchError(this.handleError('Update user'))
      );
  }

  getUsers(){
    return this.httpClient.get(`${environment.api.POSTS_URL}/users`)
      .pipe(
        tap(users => console.log('Users retrieved!')),
        catchError(this.handleError('Get address', []))
      );
  }

  getPost(id): Observable<any> {
    return this.httpClient.get(`${environment.api.POSTS_URL}/posts/` + id)
      .pipe(
        tap(_ => console.log(`User fetched: ${id}`)),
        catchError(this.handleError(`Get user id=${id}`))
      );
  }


  addPost(params): Observable<any> {
    return this.httpClient.post(`${environment.api.POSTS_URL}/posts`, params, this.httpOptions)
      .pipe(
        catchError(this.handleError('Error occured'))
      );
  }

  getPosts(){
    return this.httpClient.get(`${environment.api.POSTS_URL}/posts`)
      .pipe(
        tap(users => console.log('Users retrieved!')),
        catchError(this.handleError('Get address', []))
      );
  }


  deletePost(id){
    return this.httpClient.delete(`${environment.api.POSTS_URL}/posts/` + id, this.httpOptions)
      .pipe(
        tap(_ => console.log(`User deleted: ${id}`)),
        catchError(this.handleError('Delete user'))
      );
  }

  updatePost(id, credentials): Observable<any> {
    return this.httpClient.put(`${environment.api.POSTS_URL}/posts/` + id, credentials, this.httpOptions)
      .pipe(
        tap(_ => console.log(`User updated: ${id}`)),
        catchError(this.handleError('Update user'))
      );
  }
 


  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);
      console.log(`${operation} failed: ${error.message}`);
      return of(result as T);
    };
  }  
  
}