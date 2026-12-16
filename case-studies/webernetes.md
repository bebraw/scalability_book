# Webernetes – Comparing generated behavior with a real cluster

Can all three replicas be running while users still get failed requests?
In [Chapter 8's orchestration lab](/chapters/scaling/#orchestration-control-loop-lab), deploy the broken release, wait for the replica count to recover, then send a request.
Which observation tells you whether a user can reach a working application?

The lab runs Webernetes, a partial TypeScript implementation of Kubernetes.
Sam Rose built it at ngrok so readers could restart containers and watch how a cluster responds, all in their browser.
He used coding agents to port much of the code.
How could he check whether the simulator teaches readers the right behavior? [Rose's development account](https://ngrok.com/blog/i-ported-kubernetes-to-the-browser)

## When is a pod ready to serve requests?

::label[shared-tests-created-a-behavioral-contrast]

A [shared readiness test](https://github.com/ngrok/webernetes/blob/ccf55325db72e644ad10df60a29e01c70aa8e2b0/src/client/tests/probe.test.ts) runs the same steps on the simulator and a real k3s cluster.
It starts a pod and checks that both the container and the pod report that they are unready.
Once the HTTP endpoint starts answering successfully, it checks that both become ready.
Imagine a simulator that reports the pod as unready while it is pending but marks it ready the instant the container starts running.
Both checks could pass: the first does not require the container to be running yet.
How would you keep the endpoint failing long enough to check that a running container with a failing readiness probe is still unready?

The real cluster can surprise you too.
While developing his [probe demonstrations](https://ngrok.com/blog/probes), Rose saw Kubernetes check the health of a restarted container before its startup probe had succeeded.
That check could restart the container again while it was still starting.
Rose reported what he saw, and Kubernetes maintainers fixed the order of the checks. [Upstream report](https://github.com/kubernetes/kubernetes/issues/141155) · [Merged fix](https://github.com/kubernetes/kubernetes/pull/141342)
