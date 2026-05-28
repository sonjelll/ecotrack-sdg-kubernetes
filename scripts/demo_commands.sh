#!/usr/bin/env bash
set -e

# 1. Jalankan cluster 2 node
minikube start -p sdg-k8s --nodes=2 --cpus=2 --memory=4096

# 2. Aktifkan addon penting
minikube addons enable metrics-server -p sdg-k8s
minikube addons enable ingress -p sdg-k8s

# 3. Build image langsung ke Docker daemon milik Minikube
eval $(minikube -p sdg-k8s docker-env)
docker build -t eco-track:1.0 ./app

# 4. Deploy manifest
kubectl apply -k ./k8s
kubectl rollout status deployment/eco-track-deployment -n sdg

# 5. Cek object Kubernetes
kubectl get nodes -o wide
kubectl get all -n sdg
kubectl get ingress -n sdg
kubectl get hpa -n sdg

# 6. Akses aplikasi via NodePort
minikube service eco-track-service -n sdg -p sdg-k8s --url

# 7. Uji load balancing dari dalam cluster
kubectl run curl-test -n sdg --rm -it --image=curlimages/curl --restart=Never -- \
  sh -c 'for i in $(seq 1 10); do curl -s http://eco-track-service/api/stats | grep servedByPod; done'

# 8. Uji HPA
kubectl apply -f ./k8s/06-load-test-job.yaml
kubectl get hpa -n sdg -w
