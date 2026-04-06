# CI/CD Learning Roadmap: Beginner → Advanced

> Mục tiêu: Nắm vững CI/CD pipeline từ khái niệm cơ bản đến triển khai thực tế trên cloud.

---

## Level 1 — Beginner: Nền tảng CI/CD

### Khái niệm cốt lõi

| Khái niệm                       | Giải thích                                                    |
| ------------------------------- | ------------------------------------------------------------- |
| **CI (Continuous Integration)** | Tự động build & test mỗi khi có code mới được push lên repo   |
| **CD (Continuous Delivery)**    | Tự động đưa code đã pass test vào trạng thái sẵn sàng deploy  |
| **CD (Continuous Deployment)**  | Tự động deploy thẳng lên production không cần manual approval |
| **Pipeline**                    | Chuỗi các bước tự động: build → test → deploy                 |
| **Artifact**                    | Output của bước build (docker image, zip file, .jar...)       |

### Công cụ cần biết

- **Git** — version control cơ bản: commit, branch, merge, pull request
- **GitHub Actions** (hoặc GitLab CI) — nền tảng CI/CD free, dễ bắt đầu
- **YAML** — ngôn ngữ cấu hình pipeline

### Thực hành

- [ ] Tạo repo GitHub + viết workflow đơn giản chạy `echo "Hello CI/CD"`
- [ ] Tự động chạy `npm test` mỗi khi push lên branch `main`
- [ ] Hiểu khái niệm trigger: `push`, `pull_request`, `schedule`

---

## Level 2 — Elementary: Pipeline thực tế

### Build & Test Automation

- Cấu hình **matrix build** (test trên nhiều Node.js version)
- Caching dependencies (`actions/cache`) để tăng tốc pipeline
- Chạy **lint** (ESLint, Prettier) và **unit test** (Jest) trong pipeline
- Upload **test coverage report** (Codecov, Coveralls)
- Dùng **artifacts** để lưu build output giữa các job

### Branching Strategy

- **Feature branch** → tạo PR → CI tự chạy test → merge vào `main`
- Protect branch: cần CI pass mới được merge
- Quy ước commit message (Conventional Commits)

### Secrets & Environment Variables

- Lưu API keys, tokens vào **GitHub Secrets** (không hardcode)
- Phân biệt `env` level: workflow / job / step
- Dùng `.env.example` để document các biến cần thiết

### Thực hành

- [ ] Pipeline: lint → test → build cho Next.js app
- [ ] Configure branch protection rule
- [ ] Dùng `GITHUB_TOKEN` để comment kết quả test lên PR

---

## Level 3 — Intermediate: Deploy lên Cloud

### Containerization

- Viết **Dockerfile** tối ưu (multi-stage build, layer caching)
- Build & push Docker image lên **ECR** (AWS) / Docker Hub
- Scan image bảo mật với **Trivy** hoặc **Snyk**

### AWS Core Services cho CI/CD

| Service                 | Vai trò                                    |
| ----------------------- | ------------------------------------------ |
| **ECR**                 | Container registry lưu Docker image        |
| **ECS / Fargate**       | Chạy container không cần quản lý server    |
| **S3 + CloudFront**     | Host static site (Next.js export)          |
| **Amplify**             | Deploy Next.js fullstack                   |
| **IAM Role**            | Phân quyền cho GitHub Actions thao tác AWS |
| **SSM Parameter Store** | Lưu config/secrets cho ứng dụng            |

### Authentication với AWS (Không dùng long-lived credentials)

- Dùng **OIDC (OpenID Connect)** để GitHub Actions assume IAM Role
- Không bao giờ lưu `AWS_ACCESS_KEY_ID` vào GitHub Secrets

### Deployment Strategies

- **Rolling update** — thay thế dần instance cũ
- **Blue/Green** — chạy song song 2 môi trường, switch traffic
- **Canary** — route % nhỏ traffic sang version mới

### Thực hành

- [ ] Build Docker image → push ECR trong GitHub Actions
- [ ] Deploy lên ECS với rolling update
- [ ] Setup OIDC thay vì dùng IAM User credentials

---

## Level 4 — Advanced: Môi trường & Chất lượng

### Multi-Environment Pipeline

```
feature branch → dev env (auto deploy)
main branch    → staging env (auto deploy)
tag release    → production env (manual approval)
```

- Dùng **GitHub Environments** với `required_reviewers`
- Quản lý config theo môi trường với **environment-specific secrets**

### Infrastructure as Code (IaC)

- **Terraform** / **AWS CDK** — quản lý hạ tầng bằng code
- Pipeline tự động `terraform plan` (PR) → `terraform apply` (merge)
- Tách **app pipeline** và **infra pipeline**

### Testing nâng cao trong pipeline

- **Integration tests** chạy với services thật (PostgreSQL, Redis trong Docker)
- **E2E tests** (Playwright/Cypress) chạy sau khi deploy lên staging
- **Performance tests** (K6, Locust) — smoke test trước khi production

### Security & Compliance

- **SAST** (Static Analysis) — CodeQL, SonarQube trong pipeline
- **Dependency scan** — Dependabot, npm audit
- **Secret scanning** — chặn commit chứa credentials
- **DAST** (Dynamic Analysis) — OWASP ZAP sau khi deploy

### Observability trong Pipeline

- Tracking **deployment frequency**, **lead time**, **MTTR** (DORA metrics)
- Pipeline notification: Slack / Teams khi fail/succeed
- **Rollback strategy** tự động khi health check fail

### Thực hành

- [ ] Multi-environment pipeline với manual approval cho production
- [ ] Terraform pipeline tự động
- [ ] Tích hợp Slack notification

---

## Level 5 — Expert: GitOps & Scale

### GitOps

- **Git là single source of truth** cho cả app lẫn infra
- **ArgoCD** / **Flux** — tự động sync Kubernetes cluster với Git repo
- Pull-based vs Push-based deployment model

### Advanced Patterns

- **Trunk-based development** — mọi người commit thẳng vào `main`, dùng feature flags
- **Feature flags** (LaunchDarkly, Unleash) — deploy không release
- **Database migrations** tự động trong pipeline (zero-downtime)
- **Immutable infrastructure** — không patch server, luôn deploy fresh

### Pipeline Optimization

- **Parallel jobs** — chạy test suite song song để giảm thời gian
- **Incremental builds** — chỉ rebuild phần bị thay đổi (Nx, Turborepo)
- **Self-hosted runners** — EC2/ECS chạy GitHub Actions runner để giảm chi phí & tăng tốc
- **Pipeline as code reuse** — dùng composite actions / reusable workflows

### Platform Engineering

- Xây dựng **Internal Developer Platform (IDP)** cho team
- **Golden path** — template pipeline chuẩn cho toàn org
- **Policy as Code** — OPA, AWS SCPs kiểm soát những gì pipeline được làm

---

## Tóm tắt lộ trình

```
Beginner   → Hiểu CI/CD là gì, viết workflow đơn giản
Elementary → Pipeline lint/test/build thực tế, quản lý secrets
Intermediate→ Deploy lên AWS, containerization, OIDC
Advanced   → Multi-env, IaC, security scanning, DORA metrics
Expert     → GitOps, feature flags, platform engineering
```

## Tài nguyên học tập

| Resource                                                                                             | Level             |
| ---------------------------------------------------------------------------------------------------- | ----------------- |
| [GitHub Actions Docs](https://docs.github.com/en/actions)                                            | Beginner–Advanced |
| [AWS Well-Architected — DevOps](https://docs.aws.amazon.com/wellarchitected/latest/devops-guidance/) | Intermediate+     |
| [The DevOps Handbook](https://itrevolution.com/product/the-devops-handbook/)                         | All levels        |
| [DORA Research](https://dora.dev/)                                                                   | Advanced          |
| [ArgoCD Docs](https://argo-cd.readthedocs.io/)                                                       | Expert            |
