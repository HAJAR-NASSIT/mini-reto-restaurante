import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Restaurante } from './restaurante';

@Injectable({ providedIn: 'root' })
export class Restaurantes {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/locations';

  // GET: obtener el array completo desde json-server.
  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url);
  }

  // GET: obtener un restaurante usando su id de la sesión actual.
  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(this.url + '/' + encodeURIComponent(id));
  }
}
