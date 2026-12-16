import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Restaurante } from '../restaurante';
import { Restaurantes } from '../restaurantes';
import { municipio, territorio, tipo, urlMapa, urlWeb } from '../datos';

@Component({
  selector: 'app-restaurante-detalle',
  imports: [RouterLink],
  templateUrl: './restaurante-detalle.html',
  styleUrl: './restaurante-detalle.css'
})
export class RestauranteDetalle implements OnInit {
  constructor(private ruta: ActivatedRoute, private servicio: Restaurantes) {}

  restaurante = signal<Restaurante | undefined>(undefined);
  cargando = signal(true);
  error = signal('');
  municipio = municipio;
  territorio = territorio;
  tipo = tipo;
  urlWeb = urlWeb;
  urlMapa = urlMapa;

  ngOnInit(): void {
    // Leer el identificador de la URL y consultar la API.
    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) {
      this.error.set('No se ha indicado un restaurante.');
      this.cargando.set(false);
      return;
    }
    this.servicio.uno(id).pipe(
      catchError(error => {
        if (error.status === 404) {
          this.error.set('Este restaurante no está disponible. Si se ha reiniciado json-server, su identificador puede haber cambiado.');
        } else {
          this.error.set('No se pudo conectar con json-server. Comprueba el servidor del puerto 3000.');
        }
        return of(undefined);
      })
    ).subscribe(r => {
      this.restaurante.set(r);
      this.cargando.set(false);
    });
  }
}
