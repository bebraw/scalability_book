# Hosting the tracker

Your team chooses the host.
A free service is fine, and you don’t need instructor approval for spring 2027.
The department does not provide hosting.
Before signing up, check the current plan limits, whether the provider permits your benchmark and how the tracker will keep its data across restarts.
A local SQLite file needs a persistent volume that survives replacement of the application instance.
If you already have a suitable host, go straight to the [Compare deployment instructions](/project/compare/#validate-one-realistic-deployment).

::label[p-if-this-is-your-first-time-putting-a-19ezt8]

## Choose a host

Start with the storage your tracker already uses.
The services below are examples.
If the free tier cannot run your workload, check alternatives or ask your TA for help before spending money.

- **Render and Neon** suit a tracker that runs a web server and already uses PostgreSQL.
  Render runs the application and gives it a URL.
  Neon stores the events.
  Render's free web service loses local files when it restarts, including any SQLite database kept there. [Render free service limits](https://render.com/docs/free)
- **Northflank Sandbox** can host a web service and its database in one project. [Northflank Sandbox plan](https://northflank.com/pricing)
- **Cloudflare Workers and D1** suit a tracker built as a Worker.
  The walkthrough shows how to connect the Worker to D1 and create its tables in the remote database. [Workers and D1 walkthrough](https://developers.cloudflare.com/d1/get-started/)

## Deploy a PostgreSQL tracker on Render

1. Create a database on Neon's free plan.
   Copy its connection string and use it to run the same migrations that create the tracker's tables locally. [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app)
2. On Render, create a **Web Service** from your repository and choose the **Free** instance.
   Enter your build and start commands.
   Set the connection string in the environment variable your tracker reads, often `DATABASE_URL`.
   Configure the server to listen on `0.0.0.0` at the port in `PORT`. [First Render deploy](https://render.com/docs/your-first-deploy)
3. Deploy the commit you selected after the scaling experiment.
   Check the running revision in the Render dashboard, then open the service URL and create a work item with a distinctive title.
   Find its creation event in the feed.
4. Choose **Manual Deploy → Restart service** to replace the running instance with the same commit and configuration.
   Open the same service URL in a fresh browser session, select the workspace you used before the restart, and find the same item and its creation event.
   You replaced the application instance while the database stayed available.
   To test database recovery, restore a backup into an empty test database and check the same item and event there. [Render restart guide](https://render.com/docs/deploys#restarting-a-service)

Before pointing the benchmark adapter at the hosted URL, use a separate disposable database with synthetic fixtures only.
Verify its host and database name against the provider dashboard, inspect the reset command’s scope and use credentials restricted to that database.
If you can’t confirm isolation, stop before resetting.
Rerun the [shared baseline](/project/procedures/#shared-baseline-workload) using the same revision, fixture resets, and timing boundary.
If you tested a year's worth of events only on your own machine, identify that result as local.
