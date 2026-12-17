# Стенд защиты на VPS

[otclik-irip.rest](https://otclik-irip.rest/) работает на VPS Time-Host в Москве. Преподаватель запускает обсуждение из карточки пары, студенты подключаются через журнал или QR на проекторе. Для показа используются вымышленные профили и расписание.

Caddy обслуживает HTTPS с сертификатом Let’s Encrypt и передаёт HTTP и WebSocket в контейнер приложения. Интерфейс React и API FastAPI собираются корневым `Dockerfile`. База SQLite хранится в постоянном каталоге контейнера. Домен зарегистрирован через 1REG, DNS указывает на VPS.

## Как сверить запущенную версию

[Версия запущенного образа](https://otclik-irip.rest/version.json) содержит полный SHA Git. Файл формируется внутри образа при сборке. Откройте этот коммит в репозитории и убедитесь, что SHA совпадает с версией, заявленной для защиты.

На VPS ту же версию можно проверить по метке запущенного Docker-образа:

```bash
docker inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' otklik
```

Чтобы повторить сборку, выполните команды из корня репозитория. Они используют коммит из заявки. Ветка `main` содержит более поздние изменения документации.

```bash
git fetch origin
revision=d14101bad5cf6681820949af38c66fb919942c15
git archive "$revision" | docker build --build-arg "GIT_COMMIT=$revision" --tag "otklik:$revision" -
```
