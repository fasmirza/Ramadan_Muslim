import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from "rxjs/operators";
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';


@Injectable({
    providedIn: 'root'
  })

export class WeatherProviders {
  private apiKey:string='ffbbf6d9be82417c05be55fdfbce447c'; 
  private url:string ='';
  constructor(public http: HttpClient) {
    this.url ='https://api.openweathermap.org/data/2.5/weather?q=';

  }

   getWeather(lat, lon){
    return this.http.get('https://api.openweathermap.org/data/2.5/weather?lat='+lat+'&lon='+lon+'&appid='+this.apiKey).
        pipe(
           map((res: Response) => {
             return res;
           }), catchError( error => {
             return throwError( 'Something went wrong!' );
           })
        )
    }

    getWeatherHourly(lat, lon){
      return this.http.get('https://pro.openweathermap.org/data/2.5/forecast/hourly?lat='+lat+'&lon='+lon+'&appid='+this.apiKey).
          pipe(
             map((res: Response) => {
               return res;
             }), catchError( error => {
               return throwError( 'Something went wrong!' );
             })
          )
      }

    getWeatherForcast(lat, lon){
        return this.http.get('https://api.openweathermap.org/data/2.5/forecast?lat='+lat+'&lon='+lon+'&appid='+this.apiKey).
            pipe(
               map((res: Response) => {
                 return res;
               }), catchError( error => {
                 return throwError( 'Something went wrong!' );
               })
            )
        }

        getWeatherNextWeek(lat, lon){
            return this.http.get('https://api.openweathermap.org/data/2.5/forecast?lat='+lat+'&lon='+lon+'&appid='+this.apiKey+'&cnt=7').
                pipe(
                   map((res: Response) => {
                     return res;
                   }), catchError( error => {
                     return throwError( 'Something went wrong!' );
                   })
                )
            }
 
 

  
}