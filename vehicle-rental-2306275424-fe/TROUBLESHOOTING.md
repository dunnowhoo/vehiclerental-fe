# Frontend Deployment Troubleshooting

## 🔴 Problem: Frontend masih menggunakan localhost URLs

### Symptoms:
```
Access to XMLHttpRequest at 'http://localhost:8081/api/auth/login' 
from origin 'http://2306275424-fe.hafizmuh.site' has been blocked by CORS policy
```

### Root Cause:
Frontend Vite menggunakan environment variables **saat build time**. Jika GitLab CI/CD variables tidak di-set, Vite akan fallback ke `.env` file yang berisi `localhost` URLs.

---

## ✅ Solution Checklist

### 1. **Verify GitLab CI/CD Variables**

Buka GitLab repository → **Settings → CI/CD → Variables**

Pastikan variables berikut sudah ditambahkan:

| Variable Name | Value | Status |
|---------------|-------|--------|
| `VITE_API_URL` | `http://2306275424-be.hafizmuh.site` | ❓ |
| `VITE_AUTH_SERVICE_URL` | `http://2306275576-be.hafizmuh.site` | ❓ |
| `VITE_API_POLICY_URL` | `http://2306207291-fe.hafizmuh.site` | ❓ |

**PENTING**: 
- Set **Protected** = ✅ (hanya untuk protected branches)
- Set **Masked** = ❌ (URLs tidak perlu di-mask)

### 2. **Verify Dockerfile**

File: `vehicle-fe/vehicle-rental-2306275424-fe/Dockerfile`

Pastikan ada:
```dockerfile
ARG VITE_API_URL
ARG VITE_AUTH_SERVICE_URL
ARG VITE_API_POLICY_URL

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL
ENV VITE_API_POLICY_URL=$VITE_API_POLICY_URL

RUN echo "VITE_API_URL=$VITE_API_URL" > .env.production && \
    echo "VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL" >> .env.production && \
    echo "VITE_API_POLICY_URL=$VITE_API_POLICY_URL" >> .env.production
```

### 3. **Verify .gitlab-ci.yml**

File: `vehicle-fe/vehicle-rental-2306275424-fe/.gitlab-ci.yml`

Pastikan Docker build command ada build args:
```yaml
sudo docker build \
  --build-arg VITE_API_URL=$VITE_API_URL \
  --build-arg VITE_AUTH_SERVICE_URL=$VITE_AUTH_SERVICE_URL \
  --build-arg VITE_API_POLICY_URL=$VITE_API_POLICY_URL \
  -t $DOCKER_IMAGE_NAME:$IMAGE_TAG .
```

### 4. **Trigger New Build**

Setelah GitLab CI/CD variables di-set:

```bash
cd vehicle-fe/vehicle-rental-2306275424-fe
git commit --allow-empty -m "Trigger rebuild with production URLs"
git push
```

### 5. **Monitor Pipeline**

1. Buka GitLab → **CI/CD → Pipelines**
2. Click pada pipeline yang sedang running
3. Check **docker-build-push** job logs
4. Pastikan ada output seperti:
   ```
   --build-arg VITE_API_URL=http://2306275424-be.hafizmuh.site
   --build-arg VITE_AUTH_SERVICE_URL=http://2306275576-be.hafizmuh.site
   --build-arg VITE_API_POLICY_URL=http://2306207291-fe.hafizmuh.site
   ```

### 6. **Verify Deployment**

Setelah pipeline selesai:

1. Buka `http://2306275424-fe.hafizmuh.site`
2. Open Browser DevTools (F12) → **Network** tab
3. Try login
4. Check request URL - seharusnya ke:
   ```
   http://2306275576-be.hafizmuh.site/api/auth/login
   ```
   BUKAN `localhost:8081`

---

## 🔍 Debug Commands

### Check if variables are set in GitLab:
1. Go to GitLab repository
2. Settings → CI/CD → Variables
3. Expand "Variables" section
4. Search for `VITE_`

### Check Docker image environment:
```bash
# SSH to EC2
ssh ubuntu@your-ec2-host

# Check running container
sudo docker ps | grep vehiclerental-fe

# Inspect container (won't show build-time vars, but useful for debugging)
sudo docker inspect <container-id>
```

### Check built JavaScript bundle:
```bash
# SSH to EC2
ssh ubuntu@your-ec2-host

# Get pod name
sudo k3s kubectl get pods | grep vehiclerental-fe

# Exec into pod
sudo k3s kubectl exec -it <pod-name> -- sh

# Check built files
cd /usr/share/nginx/html/assets
cat index-*.js | grep -o "http://[^\"]*" | head -20
```

Jika masih muncul `localhost`, berarti build args tidak ter-inject.

---

## 🚨 Common Mistakes

### 1. **Variables tidak di-set di GitLab**
❌ Lupa menambahkan variables di GitLab CI/CD settings
✅ Tambahkan semua 3 variables (`VITE_API_URL`, `VITE_AUTH_SERVICE_URL`, `VITE_API_POLICY_URL`)

### 2. **Variables di-set tapi tidak Protected**
❌ Variables tidak di-set sebagai "Protected"
✅ Set "Protected" = ✅ jika branch `travelapap` adalah protected branch

### 3. **Typo di variable name**
❌ `VITE_AUTH_URL` (salah)
✅ `VITE_AUTH_SERVICE_URL` (benar)

### 4. **Tidak trigger rebuild setelah set variables**
❌ Set variables tapi tidak push commit baru
✅ Push commit baru atau trigger manual pipeline

### 5. **Cache Docker layer**
❌ Docker menggunakan cached layer lama
✅ Di GitLab CI/CD, setiap build akan pull fresh karena tidak ada cache

---

## 📝 Quick Fix Checklist

- [ ] GitLab CI/CD variables sudah di-set (3 variables)
- [ ] Variables di-set sebagai "Protected"
- [ ] Dockerfile sudah ada ARG dan ENV declarations
- [ ] .gitlab-ci.yml sudah ada --build-arg flags
- [ ] Push commit baru untuk trigger rebuild
- [ ] Pipeline berhasil (green checkmark)
- [ ] Test login di browser - URL sudah bukan localhost

---

## 🆘 Still Not Working?

Jika setelah semua langkah di atas masih tidak work:

1. **Check Pipeline Logs**
   - Buka GitLab → CI/CD → Pipelines → Click pipeline
   - Check "docker-build-push" job
   - Pastikan build args ter-print di logs

2. **Manual Test Build**
   ```bash
   cd vehicle-fe/vehicle-rental-2306275424-fe
   docker build \
     --build-arg VITE_API_URL=http://2306275424-be.hafizmuh.site \
     --build-arg VITE_AUTH_SERVICE_URL=http://2306275576-be.hafizmuh.site \
     --build-arg VITE_API_POLICY_URL=http://2306207291-fe.hafizmuh.site \
     -t test-fe:latest .
   
   # Run container
   docker run -p 8080:80 test-fe:latest
   
   # Test di browser: http://localhost:8080
   ```

3. **Contact Support**
   - Provide pipeline logs
   - Provide browser console errors
   - Provide GitLab CI/CD variables screenshot (mask sensitive data)
