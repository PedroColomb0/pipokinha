# Deploy do Pipokinha 🍿 na VPS

- Site: **https://pipokinha.prototiposistema.tech**
- API: **https://apipipokinha.prototiposistema.tech/api/…**. É o mesmo app: o back-end são as rotas `/api` do Next.

O app roda num container Docker publicado só em `127.0.0.1:3150`, igual aos outros da VPS. O nginx da VPS recebe o tráfego dos dois domínios e repassa pra ele.

> **Uma instância só.** As salas do tabuleiro online ficam na memória do processo. Não escale para 2+ réplicas. Reiniciar o container encerra as salas abertas; os jogos de passar o celular não são afetados, porque guardam tudo no navegador.

## 1. DNS

Os registros A `pipokinha` e `apipipokinha` precisam apontar pro IP da VPS. Confira com:

```bash
dig +short pipokinha.prototiposistema.tech
dig +short apipipokinha.prototiposistema.tech
```

## 2. Subir o código e o container

```bash
# na VPS
git clone <url-do-repo> /opt/pipokinha      # ou: rsync -av --exclude node_modules --exclude .next ./ vps:/opt/pipokinha
cd /opt/pipokinha
docker compose up -d --build
docker compose ps                            # deve ficar "healthy"
curl -s http://127.0.0.1:3150/api/saude      # {"ok":true}
```

A porta 3150 foi escolhida por estar livre. Já usadas: 3000, 3101, 3102, 3111, 3112, 3121, 3122, 3131, 3207, 3208. Para trocar, mude só o lado esquerdo em `docker-compose.yml` (`127.0.0.1:XXXX:3000`) e o `upstream` no arquivo do nginx.

## 3. nginx + HTTPS

```bash
sudo cp deploy/nginx/pipokinha.conf /etc/nginx/sites-available/pipokinha
sudo ln -s /etc/nginx/sites-available/pipokinha /etc/nginx/sites-enabled/pipokinha
sudo nginx -t && sudo systemctl reload nginx

sudo certbot --nginx -d pipokinha.prototiposistema.tech -d apipipokinha.prototiposistema.tech
```

O bloco do `/api/salas/<código>/stream` é importante: ele desliga o buffer e dá 1h de timeout. Sem isso, o tempo real do tabuleiro trava ou cai a cada 60s.

Se a VPS usa **Caddy** em vez de nginx, o equivalente é:

```
pipokinha.prototiposistema.tech, apipipokinha.prototiposistema.tech {
    reverse_proxy 127.0.0.1:3150 {
        flush_interval -1
    }
}
```

## 4. Atualizar

```bash
cd /opt/pipokinha
git pull
docker compose up -d --build
docker image prune -f
```

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| Celular fica em "reconectando…" | nginx com buffer no `/stream`. Confira o bloco do SSE e rode `nginx -t`. |
| "Sala não encontrada" depois de um tempo | O container reiniciou, ou a sala ficou 6h parada. Crie outra. |
| QR code com endereço errado | A tela tem que ser aberta pelo domínio (https://pipokinha…), não pelo IP. |

Logs: `docker compose logs -f pipokinha`
