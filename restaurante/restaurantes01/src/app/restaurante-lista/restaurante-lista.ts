import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import { Restaurante } from '../restaurante';
import { Restaurantes } from '../restaurantes';
import { municipio, normalizar, opciones, territorio, tipo } from '../datos';

interface Filtros {
  busqueda: string;
  territorio: string;
  municipio: string;
  tipo: string;
  orden: string;
  pagina: number;
}

@Component({
  selector: 'app-restaurante-lista',
  imports: [RouterLink, FormsModule, NgxPaginationModule],
  templateUrl: './restaurante-lista.html',
  styleUrl: './restaurante-lista.css'
})
export class RestauranteLista implements OnInit {
  private servicio = inject(Restaurantes);
  private router = inject(Router);
  private claveFiltros = 'mesa-euskadi-filtros';
  readonly restaurantes = signal<Restaurante[]>([]);
  readonly cargando = signal(true);
  readonly error = signal('');
  readonly busqueda = signal('');
  readonly territorioElegido = signal('');
  readonly municipioElegido = signal('');
  readonly tipoElegido = signal('');
  readonly orden = signal('original');
  readonly pagina = signal(1);
  readonly porPagina = 10;

  readonly municipio = municipio;
  readonly territorio = territorio;
  readonly tipo = tipo;

  // Los signals calculados se actualizan automáticamente cuando cambian los filtros.
  readonly territorios = computed(() => opciones(this.restaurantes().map(territorio)));
  readonly tipos = computed(() => opciones(this.restaurantes().map(tipo)));

  readonly porTerritorio = computed(() => {
    const seleccionado = this.territorioElegido();
    return this.restaurantes().filter(r => !seleccionado || territorio(r) === seleccionado);
  });

  readonly municipios = computed(() => opciones(this.porTerritorio().map(municipio)));

  readonly filtrados = computed(() => {
    const texto = normalizar(this.busqueda());
    const elegido = normalizar(this.municipioElegido());
    const categoria = this.tipoElegido();
    const lista = this.porTerritorio().filter(r => {
      const nombreMunicipio = normalizar(municipio(r));
      return nombreMunicipio.includes(texto)
        && (!elegido || nombreMunicipio === elegido)
        && (!categoria || tipo(r) === categoria);
    });
    if (this.orden() === 'az') lista.sort((a, b) => a.documentName.localeCompare(b.documentName, 'es'));
    if (this.orden() === 'za') lista.sort((a, b) => b.documentName.localeCompare(a.documentName, 'es'));
    return lista;
  });

  readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.filtrados().length / this.porPagina)));
  readonly inicioVisible = computed(() => this.filtrados().length ? (this.pagina() - 1) * this.porPagina + 1 : 0);
  readonly finVisible = computed(() => Math.min(this.pagina() * this.porPagina, this.filtrados().length));

  ngOnInit(): void {
    this.recuperarFiltros();
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.servicio.todos().subscribe({
      next: lista => {
        this.restaurantes.set(lista);
        // Comprobación exigida por el reto.
        console.log('Restaurantes cargados:', lista.length);
        console.log(lista);
        if (!this.territorios().includes(this.territorioElegido())) this.territorioElegido.set('');
        if (!this.municipios().includes(this.municipioElegido())) this.municipioElegido.set('');
        if (!this.tipos().includes(this.tipoElegido())) this.tipoElegido.set('');
        const max = Math.max(1, Math.ceil(this.filtrados().length / this.porPagina));
        if (this.pagina() > max) this.pagina.set(1);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudo conectar con json-server. Comprueba que está activo en el puerto 3000.');
        this.cargando.set(false);
      }
    });
  }

  cambiarBusqueda(valor: string): void {
    this.busqueda.set(valor);
    this.reiniciarPagina();
  }

  cambiarTerritorio(valor: string): void {
    this.territorioElegido.set(valor);
    // El municipio anterior puede pertenecer a otro territorio.
    this.municipioElegido.set('');
    this.reiniciarPagina();
  }

  cambiarMunicipio(valor: string): void {
    this.municipioElegido.set(valor);
    this.reiniciarPagina();
  }

  cambiarTipo(valor: string): void {
    this.tipoElegido.set(valor);
    this.reiniciarPagina();
  }

  cambiarOrden(valor: string): void {
    this.orden.set(valor);
    this.reiniciarPagina();
  }

  cambiarPagina(nueva: number): void {
    this.pagina.set(nueva);
    this.guardarFiltros();
  }

  limpiar(): void {
    this.busqueda.set('');
    this.territorioElegido.set('');
    this.municipioElegido.set('');
    this.tipoElegido.set('');
    this.orden.set('original');
    this.reiniciarPagina();
  }

  aleatorio(): void {
    // Solo respeta el territorio, no el municipio ni el tipo (paso 12).
    const candidatos = this.porTerritorio();
    if (candidatos.length === 0) return;
    const indice = Math.floor(Math.random() * candidatos.length);
    this.guardarFiltros();
    this.router.navigate(['/detalle', candidatos[indice].id]);
  }

  private reiniciarPagina(): void {
    this.pagina.set(1);
    this.guardarFiltros();
  }

  // Solo guardamos filtros, nunca ids temporales de json-server.
  private guardarFiltros(): void {
    const filtros: Filtros = {
      busqueda: this.busqueda(), territorio: this.territorioElegido(),
      municipio: this.municipioElegido(), tipo: this.tipoElegido(),
      orden: this.orden(), pagina: this.pagina()
    };
    try { localStorage.setItem(this.claveFiltros, JSON.stringify(filtros)); } catch { /* El navegador puede bloquear el almacenamiento. */ }
  }

  private recuperarFiltros(): void {
    try {
      const texto = localStorage.getItem(this.claveFiltros);
      if (!texto) return;
      const f = JSON.parse(texto) as Partial<Filtros>;
      this.busqueda.set(typeof f.busqueda === 'string' ? f.busqueda : '');
      this.territorioElegido.set(typeof f.territorio === 'string' ? f.territorio : '');
      this.municipioElegido.set(typeof f.municipio === 'string' ? f.municipio : '');
      this.tipoElegido.set(typeof f.tipo === 'string' ? f.tipo : '');
      this.orden.set(f.orden === 'az' || f.orden === 'za' ? f.orden : 'original');
      this.pagina.set(typeof f.pagina === 'number' && Number.isInteger(f.pagina) && f.pagina > 0 ? f.pagina : 1);
    } catch { /* Si el JSON guardado es inválido, se mantienen los valores iniciales. */ }
  }
}
