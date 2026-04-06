# Hands-on: CI/CD với Next.js + AWS (GitHub Actions)

> Bài thực hành này hướng dẫn xây dựng pipeline CI/CD đầy đủ cho ứng dụng Next.js deploy lên AWS ECS.
> Các bước AWS dùng `echo` để mô phỏng — không tốn chi phí, có thể chạy ngay.

---

## Cấu trúc project

```
nextjs-aws-cicd/
├── .github/
│   └── workflows/
│       ├── ci.yml          # Lint → Test → Build (chạy mọi branch)
│       └── cd.yml          # Build image → Deploy Staging → Deploy Prod
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── utils/
│   │   └── helpers.ts      # Business logic (có unit test)
│   └── __tests__/
│       └── helpers.test.ts
├── Dockerfile              # Multi-stage build
├── .dockerignore
├── next.config.js
├── jest.config.ts
├── jest.setup.ts
└── package.json
```

---

## Bước 1: Khởi tạo repo

```bash
# Tạo repo mới trên GitHub, rồi:
git clone https://github.com/<your-username>/nextjs-cicd-demo.git
cd nextjs-cicd-demo

# Copy toàn bộ file từ thư mục này vào repo
cp -r nextjs-aws-cicd/. .

npm install
```

---

## Bước 2: Chạy CI cục bộ để kiểm tra

```bash
# Lint
npm run lint

# Test với coverage
npm run test:ci

# Build
npm run build
```

---

## Bước 3: Cấu hình GitHub Repository

### 3.1 Tạo GitHub Environments

Vào **Settings → Environments** và tạo 2 environments:

| Environment  | Protection Rule                    |
| ------------ | ---------------------------------- |
| `staging`    | Không cần, auto-deploy             |
| `production` | Required reviewers: thêm chính bạn |

### 3.2 Thêm Secrets

Vào **Settings → Secrets and variables → Actions**:

| Secret              | Giá trị (demo)                                       |
| ------------------- | ---------------------------------------------------- |
| `AWS_OIDC_ROLE_ARN` | `arn:aws:iam::123456789012:role/github-actions-role` |
| `SLACK_WEBHOOK_URL` | `https://hooks.slack.com/services/...`               |

> 💡 Trong demo, các secret này không được dùng thực tế (pipeline chỉ `echo`), nên bạn có thể điền bất kỳ giá trị nào.

### 3.3 Cấu hình Branch Protection

Vào **Settings → Branches → Add rule** cho branch `main`:

- ✅ Require status checks to pass: `Lint`, `Unit Test`, `Build`
- ✅ Require branches to be up to date before merging

---

## Bước 4: Trigger CI Pipeline

```bash
# Push lên feature branch
git checkout -b feature/my-first-ci
git add .
git commit -m "feat: add initial Next.js app with CI/CD pipeline"
git push origin feature/my-first-ci
```

**Quan sát trên GitHub Actions tab:**

```
CI
├── Lint        ✅
├── Unit Test   ✅ (+ coverage artifact được upload)
└── Build       ✅ (chờ Lint & Test pass xong mới chạy)
```

---

## Bước 5: Trigger CD Pipeline — Deploy Staging

```bash
# Merge vào main (hoặc push thẳng lên main)
git checkout main
git merge feature/my-first-ci
git push origin main
```

**Quan sát CD pipeline trên GitHub Actions:**

```
CD — Deploy to AWS
├── Build & Push to ECR
│   ├── Configure AWS credentials (OIDC) ✅
│   ├── Login to ECR                     ✅ [DEMO: echo]
│   ├── Build Docker image               ✅ [DEMO: echo]
│   ├── Scan image (Trivy)               ✅ [DEMO: echo]
│   └── Push image to ECR               ✅ [DEMO: echo]
│
└── Deploy to Staging
    ├── Update ECS task definition       ✅ [DEMO: echo]
    ├── Deploy to ECS Staging            ✅ [DEMO: echo]
    ├── Wait for deployment stable       ✅ [DEMO: echo]
    └── Run smoke test                   ✅ [DEMO: echo]
```

---

## Bước 6: Trigger CD Pipeline — Deploy Production

```bash
# Tag một release version
git tag v1.0.0
git push origin v1.0.0
```

**Lúc này pipeline sẽ:**

1. Chạy `Build & Push to ECR`
2. Chạy `Deploy to Staging`
3. **DỪNG lại** và chờ manual approval ở `Deploy to Production` (vì environment `production` có `required_reviewers`)
4. Sau khi bạn approve trên GitHub UI → pipeline tiếp tục
5. Deploy Production + Notify Slack

---

## Bước 7: Simulate Rollback

Nếu deployment fail, chiến lược rollback:

```bash
# Cách 1: Revert commit và push lại
git revert HEAD
git push origin main

# Cách 2: Re-deploy image cũ (tag version trước)
# [DEMO]
echo "aws ecs update-service \
  --cluster app-cluster \
  --service nextjs-demo-prod \
  --task-definition nextjs-demo-prod:PREVIOUS_VERSION"
```

---

## Giải thích kiến trúc pipeline

```
                    ┌─────────────────────────────────────────┐
  Push to branch ──▶│           CI Pipeline                   │
                    │  lint ──▶ test ──▶ build                │
                    └─────────────────────────────────────────┘
                                      │ pass
                                      ▼
  Push to main ──────────────▶ ┌─────────────────────────────────┐
                                │        CD Pipeline              │
                                │                                 │
                                │  1. Build Docker image          │
                                │  2. Scan (Trivy)                │
                                │  3. Push to ECR                 │
                                │        │                        │
                                │        ▼                        │
                                │  4. Deploy → Staging (auto)     │
                                │  5. Smoke test                  │
                                └─────────────────────────────────┘
                                                │
  Push tag v*.*.* ──────────────────────────────┘
                                                │
                                    ┌───────────▼──────────────┐
                                    │  Manual Approval (GitHub  │
                                    │  Environment Protection)  │
                                    └───────────┬──────────────┘
                                                │ approved
                                                ▼
                                    ┌───────────────────────────┐
                                    │  Deploy → Production      │
                                    │  (Blue/Green via ECS)     │
                                    │  + Slack notification     │
                                    └───────────────────────────┘
```

---

## Key concepts được thực hành

| Concept                      | Nơi thể hiện trong code                              |
| ---------------------------- | ---------------------------------------------------- |
| **Dependency giữa jobs**     | `needs: [lint, test]` trong `ci.yml`                 |
| **Artifact sharing**         | Upload `.next/` build, coverage report               |
| **OIDC authentication**      | `configure-aws-credentials` với `role-to-assume`     |
| **Multi-stage Docker build** | `Dockerfile` (deps → builder → runner)               |
| **Environment Protection**   | `environment: production` với required reviewers     |
| **Secret management**        | `${{ secrets.AWS_OIDC_ROLE_ARN }}`                   |
| **Conditional jobs**         | `if: startsWith(github.ref, 'refs/tags/v')`          |
| **Job outputs**              | `image-uri` pass từ `build-and-push` sang `deploy-*` |
| **Deployment strategies**    | Blue/Green config trong ECS update-service           |

---

## Bước tiếp theo (nâng cao)

1. **Thêm E2E test** với Playwright chạy sau khi deploy staging
2. **Cấu hình OIDC thực tế** — xem [AWS OIDC setup guide](https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services)
3. **Thêm Terraform pipeline** — `plan` khi PR, `apply` khi merge
4. **DORA metrics** — track deployment frequency với GitHub Insights
5. **Matrix build** — test trên Node 18, 20, 22 cùng lúc
