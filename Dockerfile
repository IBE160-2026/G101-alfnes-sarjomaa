# The same no-key demo as `npm run demo`: next dev, embedded PGlite and stored rulings.
#   docker build -t toppsvar .
#   docker run --rm -p 3000:3000 toppsvar
# Data lives in the container and is gone when it is removed.
FROM node:22-slim
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci
COPY --chown=node:node . .
ENV NEXT_TELEMETRY_DISABLED=1
EXPOSE 3000
CMD ["npm", "run", "demo"]
