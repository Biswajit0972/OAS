FROM node:26-alpine3.22 AS base

WORKDIR /server/app

COPY package*.json .
COPY generate-cert.sh .
COPY tsconfig.json .

RUN npm install

COPY src ./src
COPY public ./public

RUN npm run build

FROM node:26-alpine3.22 AS runner

WORKDIR /server/app
COPY package*.json ./

RUN npm install --omit=dev

COPY --from=base /server/app/dist ./dist
COPY --from=base /server/app/public ./public
COPY --from=base /server/app/cert ./cert
ENV PORT=3000
ENV mongo_URI=mongodb://localhost:27017/server
ENV ISSUER=http://localhost:3000

EXPOSE 3000

CMD ["npm", "run", "start"]