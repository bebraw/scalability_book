# Webernetes – Comparing generated behavior with a real cluster

Can all three replicas be running while users still get failed requests?
In [Chapter 8's orchestration lab](/chapters/scaling/#orchestration-control-loop-lab), deploy the broken release, wait for the replica count to recover, then send a request.
Which observation tells you whether a user can reach a working application?

The lab runs Webernetes, a partial TypeScript implementation of Kubernetes.
Sam Rose built it at ngrok so readers could restart containers and watch how a cluster responds, all in their browser.
He used coding agents to port much of the code.
How could he check whether the simulator teaches readers the right behavior? [Rose's development account](https://ngrok.com/blog/i-ported-kubernetes-to-the-browser)
The browser shows how the simulator handles a broken release.
To check agreement with Kubernetes, Rose needed a separate comparison on a real cluster.

## When is a pod ready to serve requests?

::label[shared-tests-created-a-behavioral-contrast]

A [shared readiness test](https://github.com/ngrok/webernetes/blob/ccf55325db72e644ad10df60a29e01c70aa8e2b0/src/client/tests/probe.test.ts) runs the same steps on the simulator and a real k3s cluster.
It starts a pod and checks that both the container and the pod report that they are unready.
Once the HTTP endpoint starts answering successfully, it checks that both become ready.
Imagine a simulator that reports the pod as unready while it is pending but marks it ready the instant the container starts running.
Both checks could pass: the first does not require the container to be running yet.
Hold the endpoint in failure after the container starts and wait for a readiness probe.
At that instant, what should the container report for running and ready, what should the probe report, and should the pod receive ordinary service traffic?

The real cluster can surprise you too.
While developing his [probe demonstrations](https://ngrok.com/blog/probes), Rose saw a liveness probe run before the restarted container’s startup probe succeeded.
A failed liveness check can trigger a restart.
Readiness controls eligibility for service traffic.
Both checks should wait for startup to succeed when a startup probe is configured.
Rose reported what he saw, and Kubernetes maintainers fixed the order of the checks. [Upstream report](https://github.com/kubernetes/kubernetes/issues/141155) · [Merged fix](https://github.com/kubernetes/kubernetes/pull/141342)
