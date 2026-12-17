# Стенд защиты на VPS

[otclik-irip.rest](https://otclik-irip.rest/) работает на VPS Time-Host в Москве. Преподаватель запускает обсуждение из карточки пары, студенты подключаются через журнал или QR на проекторе. Для показа используются вымышленные профили и расписание.

Caddy обслуживает HTTPS с сертификатом Let’s Encrypt и передаёт HTTP и WebSocket в контейнер приложения. Интерфейс React и API FastAPI собираются корневым `Dockerfile`. База SQLite хранится в постоянном каталоге контейнера. Домен зарегистрирован через 1REG, DNS указывает на VPS.

## Как сверить запущенную версию

[Версия запущенного образа](https://otclik-irip.rest/version.json) содержит полный SHA Git. Файл формируется внутри образа при сборке. Откройте этот коммит в репозитории и убедитесь, что SHA совпадает с версией, заявленной для защиты.

На VPS ту же версию можно проверить по метке запущенного Docker-образа:

```bash
docker inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}' otklik
```

Чтобы повторить сборку, укажите полный SHA проверенного коммита с GitHub и передайте Docker архив этого коммита. Затем проверьте `/version.json` на развёрнутом стенде.

```bash
git fetch origin
revision=$(git rev-parse origin/feature/lecture-followup)
git archive "$revision" | docker build --build-arg "GIT_COMMIT=$revision" --tag "otklik:$revision" -
```

Для защиты используйте SHA из согласованной заявки. При обновлении ветки допускается собрать конкретный коммит, указав его вместо `origin/feature/lecture-followup`.

Render использовали для прежней выкладки. Сценарий защиты проверен по текущему адресу VPS.
