FROM node:latest

WORKDIR /home/node/app
RUN npm install express
RUN npm install body-parser
RUN npm install cookie-parser
RUN npm install mysql2
RUN npm install uuid
RUN npm install cors

COPY ./html/  /home/node/app/
COPY asym.crt /home/node/app/
COPY asym.key /home/node/app/

EXPOSE 443
