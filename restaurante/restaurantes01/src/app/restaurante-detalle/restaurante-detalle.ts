import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap, catchError, of } from 'rxjs';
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
  private ruta = inject(ActivatedRoute);
  private servicio = inject(Restaurantes);
  private destroyRef = inject(DestroyRef);
  readonly restaurante = signal<Restaurante | undefined>(undefined);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly municipio = municipio;
  readonly territorio = territorio;
  readonly tipo = tipo;
  readonly urlWeb = urlWeb;
  readonly urlMapa = urlMapa;

  ngOnInit(): void {
    // Leer el id de la URL; también funciona al recargar la página.
    this.ruta.paramMap.pipe(
      switchMap(parametros => {
        this.cargando.set(true);
        this.error.set('');
        this.restaurante.set(undefined);
        const id = parametros.get('id') || '';
        return this.servicio.uno(id).pipe(catchError(error => {
          if (error.status === 404) {
            this.error.set('Este restaurante no está disponible. Si se ha reiniciado json-server, su identificador puede haber cambiado.');
          } else {
            this.error.set('No se pudo conectar con json-server. Comprueba el servidor del puerto 3000.');
          }
          return of(undefined);
        }));
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(r => {
      this.restaurante.set(r);
      this.cargando.set(false);
    });
  }
}
