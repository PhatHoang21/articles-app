// pm2 process file for staging. Paths go through the `current` symlink.
const ROOT = "/srv/articles-app/current";

module.exports = {
  apps: [
    {
      name: "api",
      cwd: `${ROOT}/apps/api`,
      script: "dist/server.js",
      env: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: "4000",
        DB_PATH: "/srv/articles-app/shared/articles.db",
      },
    },
    {
      name: "web",
      cwd: `${ROOT}/apps/web`,
      script: "node_modules/next/dist/bin/next",
      args: "start -H 0.0.0.0 -p 3000",
      env: {
        NODE_ENV: "production",
        API_URL: "http://127.0.0.1:4000",
      },
    },
  ],
};
