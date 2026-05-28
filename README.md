# EcoTrack SDG - Proyek Kubernetes Komputasi Awan

EcoTrack SDG adalah aplikasi web sederhana bertema **SDG 7: Energi Bersih dan Terjangkau** dan **SDG 13: Penanganan Perubahan Iklim**. Aplikasi menampilkan simulasi penghematan energi, persentase energi terbarukan, dan pengurangan emisi karbon. Proyek ini dibuat untuk mendemonstrasikan Deployment, Service, Ingress, ConfigMap, dan Horizontal Pod Autoscaler (HPA) pada Kubernetes.

## Struktur Folder

```text
sdg-k8s-ecotrack/
├── app/                 # Kode aplikasi Node.js dan Dockerfile
├── k8s/                 # Manifest Kubernetes
├── scripts/             # Perintah demo dan cleanup
└── docs/                # Template laporan
```

## Prasyarat

- Docker
- kubectl
- Minikube
- VirtualBox/VMWare/Docker driver

## Jalankan Cluster 2 Node

```bash
minikube start -p sdg-k8s --nodes=2 --cpus=2 --memory=4096
minikube addons enable metrics-server -p sdg-k8s
minikube addons enable ingress -p sdg-k8s
kubectl get nodes -o wide
```

## Build Image dan Deploy

```bash
eval $(minikube -p sdg-k8s docker-env)   # Untuk Linux/macOS/Git Bash
# PowerShell: minikube -p sdg-k8s docker-env | Invoke-Expression

docker build -t eco-track:1.0 ./app
kubectl apply -k ./k8s
kubectl rollout status deployment/eco-track-deployment -n sdg
kubectl get all -n sdg
```

## Akses Aplikasi

Via NodePort:

```bash
minikube service eco-track-service -n sdg -p sdg-k8s --url
```

Via Ingress:

```bash
minikube ip -p sdg-k8s
kubectl get ingress -n sdg
```

Tambahkan ke hosts file:

```text
<MINIKUBE_IP> ecotrack.local
```

Lalu buka `http://ecotrack.local`.

## Uji Load Balancing

```bash
kubectl run curl-test -n sdg --rm -it --image=curlimages/curl --restart=Never -- \
  sh -c 'for i in $(seq 1 10); do curl -s http://eco-track-service/api/stats | grep servedByPod; done'
```

Jika hostname pod berbeda-beda, berarti Service membagi trafik ke beberapa Pod.

## Uji HPA

```bash
kubectl get hpa -n sdg
kubectl apply -f ./k8s/06-load-test-job.yaml
kubectl get hpa -n sdg -w
kubectl get pods -n sdg -w
```

Hasil yang diharapkan: jumlah Pod naik dari 2 menjadi beberapa Pod, maksimal 6, saat CPU meningkat.

## Cleanup

```bash
./scripts/cleanup.sh
```
