# Frontend Deployment Guide

## 📋 Environment Variables

Frontend menggunakan 3 environment variables yang dikonfigurasi melalui ConfigMap:

| Variable | Description | Example Value |
|----------|-------------|---------------|
| `VITE_API_URL` | Vehicle Rental Backend API | `http://2306275424-be.hafizmuh.site` |
| `VITE_AUTH_SERVICE_URL` | Profile/Auth Service API | `http://2306275576-be.hafizmuh.site` |
| `VITE_API_POLICY_URL` | Insurance Policy Frontend | `http://2306207291-fe.hafizmuh.site` |

## 🚀 Deployment Steps

### 1. Create ConfigMap

```bash
kubectl apply -f k8s/configmap.yaml
```

### 2. Verify ConfigMap

```bash
kubectl get configmap vehiclerental-fe-config -o yaml
```

### 3. Deploy Application

```bash
kubectl apply -f k8s/deployment.yaml
```

### 4. Check Deployment

```bash
# Check pods
kubectl get pods -l app=vehiclerental-fe

# Check logs
kubectl logs -f deployment/vehiclerental-fe

# Describe deployment
kubectl describe deployment vehiclerental-fe
```

## 🔄 Update Environment Variables

If you need to change the URLs:

```bash
# Edit ConfigMap
kubectl edit configmap vehiclerental-fe-config

# Or apply updated file
kubectl apply -f k8s/configmap.yaml

# Restart pods to pick up changes
kubectl rollout restart deployment/vehiclerental-fe
```

## ⚠️ Important Notes

1. **VITE_ prefix**: Vite only exposes environment variables that start with `VITE_` to the client-side code
2. **Build time vs Runtime**: For Docker builds, these variables are injected at runtime via Kubernetes
3. **HTTPS**: For production, use `https://` URLs instead of `http://`

## 📝 Production URLs

For production deployment:

```yaml
VITE_API_URL: "https://2306275424-be.hafizmuh.site"
VITE_AUTH_SERVICE_URL: "https://2306275576-be.hafizmuh.site"
VITE_API_POLICY_URL: "https://2306207291-fe.hafizmuh.site"
```

## 🛠️ Troubleshooting

### Environment variables not working:

```bash
# Check if ConfigMap exists
kubectl get configmap vehiclerental-fe-config

# Check pod environment
kubectl exec -it <pod-name> -- env | grep VITE
```

### Pod not starting:

```bash
kubectl describe pod <pod-name>
kubectl logs <pod-name>
```
