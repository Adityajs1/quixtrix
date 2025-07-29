# Quixtrix UI - React Application

Follow the steps below to set it up locally and deploy to Heroku.

---

## 🚀 Heroku Setup

### 1. Install the Heroku CLI

Download and install the Heroku CLI from:
👉 [https://devcenter.heroku.com/articles/heroku-cli](https://devcenter.heroku.com/articles/heroku-cli)

### 2. Login to Heroku

```bash
heroku login
```

This will open a browser window for you to log in. Once logged in, it will link your CLI with your Heroku account.

---

## 📥 Clone the Repository

To clone the project to your local machine:

```bash
heroku git:clone -a quixtrix-ui
cd quixtrix-ui
```

---

## ⚙️ Local Development

To run the project locally:

```bash
npm install
npm start
```

This will start the app in development mode at [http://localhost:3000](http://localhost:3000).

---

## 🚢 Deploy to Heroku

After making changes to the code, you can deploy them back to Heroku with the following commands:

```bash
git add .
git commit -am "make it better"
git push heroku master
```
