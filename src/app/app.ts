import { AuthService } from './core/services/auth.service';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('reaproveita-frontend');

  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // Páginas públicas: nelas o menu lateral fica escondido
  private readonly rotasPublicas = [
    '/',
    '/home',
    '/sobre',
    '/login',
    '/cadastro',
    '/recuperar-senha',
    '/confirmar-email',
  ];

  // Guarda o endereço atual e atualiza sempre que o usuário muda de página
  private readonly urlAtual = toSignal(
    this.router.events.pipe(
      filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  // true = mostra o menu lateral | false = esconde
  protected readonly mostrarMenuLateral = computed(() => {
    const caminho = this.urlAtual().split('?')[0].split('#')[0];
    return this.auth.autenticado() && !this.rotasPublicas.includes(caminho);
  });
}
