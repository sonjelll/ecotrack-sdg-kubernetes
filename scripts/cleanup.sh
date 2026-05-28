#!/usr/bin/env bash
kubectl delete namespace sdg --ignore-not-found=true
minikube delete -p sdg-k8s
