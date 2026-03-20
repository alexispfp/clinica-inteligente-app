# Sistema de Atendimento Inteligente para Clínicas Médicas

## Descrição do projeto

Aplicação web full stack para clínicas médicas, com Vue.js no frontend e Node.js + Express + MongoDB no backend. Permite cadastro, autenticação, agendamento de consultas e painel administrativo por perfil.

## Funcionalidades principais

- Cadastro e login com JWT.
- Perfis: paciente, secretaria e médico.
- Agendamento com validação de conflito de horário por médico.
- Painel por perfil com permissões e status das consultas.
- Integração com ViaCEP para endereço.
- Integração com OpenWeatherMap para previsão no dia da consulta.

## MVP (escopo mínimo)

- Backend com rotas de autenticação, consultas e integrações externas.
- Persistência em MongoDB.
- Frontend com telas de login, cadastro e painel por perfil.
- Documentação de execução local e deploy.

## Execução local

1. Ajuste os arquivos de ambiente:

- .env
- backend/.env
- frontend/.env

2. Suba os containers com Docker Compose:

```bash
docker compose up -d --build
```

3. Acesse a aplicação em http://localhost:3000.

## Testes

```bash
npm test
```

## Documentação do projeto

### Tecnologias

- Frontend: Vue 3, Vue Router, Vite.
- Backend: Node.js, Express, Mongoose, JWT, bcryptjs.
- Banco: MongoDB.
- Deploy: Docker, Docker Compose, Nginx.

### Estrutura principal

```text
backend/src/
	controllers/
	routes/
	models/
	middlewares/
	services/
```

### Endpoints

Autenticação

- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me

Agendamentos

- GET /api/appointments
- POST /api/appointments
- GET /api/appointments/patients
- GET /api/appointments/doctors
- PATCH /api/appointments/:id/status

Integrações externas

- GET /api/integrations/cep/:cep
- GET /api/integrations/weather?city=Sao%20Paulo&date=2026-03-20

### Autenticação e autorização

- Autenticação via JWT (8h).
- Rotas protegidas exigem header Authorization: Bearer <token>.
- Perfis: patient, secretary, doctor.

### Regras de agendamento

- Conflitos de horário são bloqueados por médico.
- Status: requested, scheduled, completed, canceled.

### Variáveis de ambiente

Principais chaves no arquivo .env:

- PORT, APP_PORT_PUBLIC
- MONGO_PORT, MONGO_PORT_PUBLIC
- MONGO_DATABASE, MONGO_ROOT_USERNAME, MONGO_ROOT_PASSWORD, MONGODB_URI
- JWT_SECRET
- OPENWEATHER_API_KEY
- FRONTEND_URL
- VITE_API_URL

## Deploy em servidor próprio (Proxmox) com HTTPS

Configuração pronta para Nginx + Certbot. Os arquivos usados estão em:

- docker-compose.prod.yml
- deploy/nginx.conf

Passo a passo (na VM do Proxmox):

1. Aponte o DNS de clinicainteligente.app para o IP público da VM.
2. Garanta que as portas 80 e 443 estejam liberadas no firewall.
3. Crie o webroot do Certbot:

```bash
sudo mkdir -p /var/www/certbot
```

4. Instale o Certbot na VM (exemplo Ubuntu):

```bash
sudo apt update
sudo apt install -y certbot
```

5. Gere o certificado (webroot):

```bash
sudo certbot certonly \
	--webroot \
	-w /var/www/certbot \
	-d clinicainteligente.app
```

6. Suba os containers com HTTPS:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

7. Renove automaticamente (recomendado):

```bash
sudo crontab -e
```

Adicione:

```text
0 3 * * * certbot renew --quiet --deploy-hook "docker compose -f /caminho/do/projeto/docker-compose.prod.yml restart nginx"
```


