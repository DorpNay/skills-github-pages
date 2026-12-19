# Private SearXNG для aLandi

Этот compose-проект запускает SearXNG и Valkey только внутри отдельной Docker network.
Единственный опубликованный порт — `127.0.0.1:8888`; он не доступен из интернета.
Gateway обращается к нему по локальному адресу VPS.

## 1. Подготовить секрет и конфигурацию

Из каталога release:

```bash
sudo install -d -m 0750 /opt/alandi/searxng
sudo cp infra/search/settings.example.yml /opt/alandi/searxng/settings.yml
sudo sed -i "s/CHANGE_ME/$(openssl rand -hex 32)/" /opt/alandi/searxng/settings.yml
sudo chmod 600 /opt/alandi/searxng/settings.yml
sudo cp infra/search/docker-compose.yml /opt/alandi/searxng/docker-compose.yml
sudo chown -R root:root /opt/alandi/searxng
```

Не публикуйте `settings.yml` и не коммитьте его.

## 2. Запустить

```bash
cd /opt/alandi/searxng
sudo docker compose up -d
sudo docker compose ps
curl -fsS 'http://127.0.0.1:8888/search?q=aLandi&format=json' >/dev/null
```

Если healthcheck / JSON-запрос не проходит, не включайте Gateway search; сначала исправьте SearXNG.

## 3. Подключить Gateway

В `/etc/alandi-gateway.env`:

```dotenv
ALANDI_SEARXNG_ENABLED=true
ALANDI_SEARXNG_BASE_URL=http://127.0.0.1:8888
ALANDI_SEARXNG_MAX_RESULTS=5
```

Затем выполните `sudo systemctl restart alandi-gateway` и протестируйте живой поиск через опубликованный aLandi-клиент. Internet Off должен исключать search tool, Internet On — возвращать реальные HTTPS URL.
