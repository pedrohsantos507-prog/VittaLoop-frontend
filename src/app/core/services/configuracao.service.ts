import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ConfiguracaoEstabelecimento } from '../models/operacional.model';

import { API_URL } from '../api.config';

@Injectable({ providedIn: 'root' })
export class ConfiguracaoService {
  private http = inject(HttpClient);
  private url = `${API_URL}/estabelecimento/configuracoes`;

  // Busca as configurações atuais do estabelecimento
  obter(): Observable<ConfiguracaoEstabelecimento> {
    return this.http.get<ConfiguracaoEstabelecimento>(this.url);
  }

  // Salva as configurações alteradas
  salvar(config: ConfiguracaoEstabelecimento): Observable<ConfiguracaoEstabelecimento> {
    return this.http.put<ConfiguracaoEstabelecimento>(this.url, config);
  }
}
