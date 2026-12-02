FROM node:latest

WORKDIR /home/node/app
RUN npm install express
RUN npm install serve-favicon

COPY ./html/ /home/node/app/
COPY asym.crt /home/node/app/
COPY asym.key /home/node/app/

EXPOSE 443


