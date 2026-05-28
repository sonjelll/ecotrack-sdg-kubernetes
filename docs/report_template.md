# Laporan Proyek Kubernetes - EcoTrack SDG

Nama: ........................................  
NIM: .........................................  
Kelas: .......................................  
Mata Kuliah: Komputasi Awan

## 1. Latar Belakang

Proyek ini menggunakan tema SDG 7, yaitu Energi Bersih dan Terjangkau, serta mendukung SDG 13 tentang Penanganan Perubahan Iklim. Aplikasi EcoTrack SDG dibuat untuk menampilkan dashboard sederhana yang memantau penghematan energi, persentase energi terbarukan, dan estimasi pengurangan emisi karbon pada lingkungan kampus.

## 2. Tujuan Aplikasi

Tujuan aplikasi adalah menyediakan simulasi dashboard monitoring energi yang dapat di-deploy pada cluster Kubernetes. Dari sisi infrastruktur, proyek ini menunjukkan penggunaan Deployment, Service, Ingress, ConfigMap, dan Horizontal Pod Autoscaler.

## 3. Arsitektur Cluster

Cluster dijalankan menggunakan Minikube multi-node dengan 1 control-plane dan 1 worker node. Aplikasi dijalankan dalam beberapa Pod yang dikelola oleh Deployment. Service digunakan sebagai load balancer internal, Ingress digunakan sebagai pintu masuk HTTP, ConfigMap menyimpan konfigurasi aplikasi, dan HPA melakukan scaling berdasarkan CPU.

## 4. Komponen Kubernetes

- Namespace: memisahkan resource proyek dengan nama `sdg`.
- ConfigMap: menyimpan `APP_TITLE`, `SDG_GOAL`, `TARGET_CO2`, dan `CAMPUS_NAME`.
- Deployment: menjalankan aplikasi Node.js dengan 2 replika awal.
- Service: mengekspos aplikasi pada port 80 dan membagi trafik ke Pod.
- Ingress: menyediakan akses HTTP menggunakan host `ecotrack.local`.
- HPA: melakukan autoscaling dari 2 sampai 6 Pod berdasarkan CPU 60%.

## 5. Langkah Implementasi

```bash
minikube start -p sdg-k8s --nodes=2 --cpus=2 --memory=4096
minikube addons enable metrics-server -p sdg-k8s
minikube addons enable ingress -p sdg-k8s
eval $(minikube -p sdg-k8s docker-env)
docker build -t eco-track:1.0 ./app
kubectl apply -k ./k8s
kubectl rollout status deployment/eco-track-deployment -n sdg
```

## 6. Pengujian

### 6.1 Pengujian Deployment

Perintah:

```bash
kubectl get pods -n sdg -o wide
kubectl get deployment -n sdg
```

Hasil yang diharapkan: terdapat minimal 2 Pod dengan status Running.

### 6.2 Pengujian Service dan Load Balancing

Perintah:

```bash
kubectl run curl-test -n sdg --rm -it --image=curlimages/curl --restart=Never -- \
  sh -c 'for i in $(seq 1 10); do curl -s http://eco-track-service/api/stats | grep servedByPod; done'
```

Hasil yang diharapkan: respons berasal dari beberapa hostname Pod yang berbeda.

### 6.3 Pengujian Ingress

Perintah:

```bash
minikube ip -p sdg-k8s
kubectl get ingress -n sdg
```

Tambahkan `<MINIKUBE_IP> ecotrack.local` ke hosts file, lalu akses `http://ecotrack.local`.

### 6.4 Pengujian HPA

Perintah:

```bash
kubectl apply -f ./k8s/06-load-test-job.yaml
kubectl get hpa -n sdg -w
kubectl get pods -n sdg -w
```

Hasil yang diharapkan: ketika CPU meningkat, HPA menambah jumlah Pod dari 2 menjadi lebih banyak, maksimal 6 Pod.

## 7. Kesimpulan

EcoTrack SDG berhasil diimplementasikan pada Kubernetes dengan komponen utama Deployment, Service, Ingress, ConfigMap, dan HPA. Aplikasi relevan dengan SDG 7 dan SDG 13 karena berfokus pada monitoring energi bersih dan pengurangan emisi. Pengujian menunjukkan bahwa Kubernetes dapat menjaga ketersediaan aplikasi, membagi trafik, dan melakukan autoscaling ketika beban meningkat.

## 8. Referensi

- Modul Praktikum Kubernetes Komputasi Awan
- Kubernetes Documentation: Horizontal Pod Autoscaling
- Kubernetes Documentation: ConfigMap
- Kubernetes Documentation: Ingress
