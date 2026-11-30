# Guide: How to Publish `istad-common-domain` to Nexus and Consume It in Microservices

This guide walks you through the complete lifecycle of taking `istad-common-domain`, publishing it as a versioned artifact to Sonatype Nexus, and configuring another microservice (such as `customer-services`) to consume it directly from Nexus.

---

## Architecture Workflow

```mermaid
flowchart LR
    subgraph Producer ["1. Producer (istad-common-domain)"]
        Src["Java Domain Entities & VO"] --> Build["Gradle Build & Jar"]
        Build --> Pub["maven-publish Plugin"]
    end

    subgraph Nexus ["2. Sonatype Nexus (http://localhost:28081)"]
        Hosted["maven-releases (Hosted)"]
        Group["maven-public (Group Repository)"]
        Hosted --> Group
    end

    subgraph Consumer ["3. Consumer (customer-service)"]
        Repo["repositories { maven-public }"]
        Dep["implementation 'kh.edu.istad:istad-common-domain:1.0.0'"]
    end

    Pub -- "publish task" --> Hosted
    Group -- "download jar" --> Repo
    Repo --> Dep
```

---

## Part 1: How to Publish `istad-common-domain` to Nexus

### Step 1.1: Configure Nexus Credentials (In Detail)

#### 1. Why Use Environment Variables?
* **Security (Zero Hardcoded Passwords):** Never hardcode usernames or passwords inside `build.gradle` or commit them to Git. If a repository is pushed to GitHub or GitLab, credentials are immediately compromised.
* **Environment Portability:** Different developers, staging servers, and production CI/CD runners can supply their own credentials or tokens without touching any build scripts.
* **CI/CD Integration:** Cloud runners (GitHub Actions, GitLab CI, Jenkins) inject sensitive secrets directly as environment variables into the runner process.

---

#### 2. How Gradle Resolves Credentials
In [build-logic/src/main/groovy/java-publishcation.gradle](file:///D:/ISTAD/microservices/istad-ite-project/build-logic/src/main/groovy/java-publishcation.gradle), credentials are resolved dynamically using fallback chaining:

```groovy
credentials {
    username = System.getenv("NEXUS_USERNAME") ?: providers.gradleProperty("nexus.username").getOrNull() ?: "admin"
    password = System.getenv("NEXUS_PASSWORD") ?: providers.gradleProperty("nexus.password").getOrNull() ?: "vathanak"
}
```

**Resolution Priority Hierarchy:**
```text
1. OS Environment Variables (System.getenv("NEXUS_USERNAME"))
      │ (if not found)
      ▼
2. User-level Gradle Property (~/.gradle/gradle.properties)
      │ (if not found)
      ▼
3. Local Default Fallback ("admin" / "vathanak")
```

---

#### 3. How to Set Environment Variables

##### Option A: Windows PowerShell (Temporary for Current Terminal Session)
Use this when you are running Gradle build commands directly in a PowerShell window:

```powershell
$env:NEXUS_USERNAME = "admin"
$env:NEXUS_PASSWORD = "your_actual_nexus_password"

# Verify they are loaded into the current session:
Get-ChildItem env:NEXUS_*
```
> *Note: These variables only exist for the current PowerShell session. If you close the terminal window, they are cleared.*

---

##### Option B: Windows Permanent Setup (Persists Across Reboots)
To configure them permanently on your Windows machine so you never have to re-enter them:

* **Via PowerShell (Run once as current user):**
  ```powershell
  [System.Environment]::SetEnvironmentVariable('NEXUS_USERNAME', 'admin', 'User')
  [System.Environment]::SetEnvironmentVariable('NEXUS_PASSWORD', 'your_actual_nexus_password', 'User')
  ```

* **Via Windows GUI:**
  1. Press `Win + R`, type `sysdm.cpl`, and press **Enter**.
  2. Select the **Advanced** tab $\rightarrow$ click **Environment Variables...**.
  3. Under **User variables for <YourUser>**, click **New...**:
     * Variable name: `NEXUS_USERNAME`
     * Variable value: `admin`
  4. Click **New...** again:
     * Variable name: `NEXUS_PASSWORD`
     * Variable value: `your_actual_nexus_password`
  5. Click **OK** $\rightarrow$ Restart your terminal or IntelliJ IDEA.

---

##### Option C: In IntelliJ IDEA (IDE Run Configurations)
If you run Gradle tasks directly from IntelliJ IDEA’s Gradle Tool Window or Run Configurations:

1. In the top toolbar, go to **Run** $\rightarrow$ **Edit Configurations...**.
2. Select your Gradle task (e.g., `publish`).
3. In the **Environment variables** field, enter:
   ```text
   NEXUS_USERNAME=admin;NEXUS_PASSWORD=your_actual_nexus_password
   ```
4. Click **Apply** and **OK**.

---

##### Option D: Linux / macOS / Bash
```bash
export NEXUS_USERNAME="admin"
export NEXUS_PASSWORD="your_actual_nexus_password"
```
To make them permanent on Unix-based machines, append those two `export` commands to your `~/.bashrc` or `~/.zshrc` profile.

---

##### Option E: In Automated CI/CD Pipelines

* **GitHub Actions (`.github/workflows/publish.yml`):**
  Store `NEXUS_USERNAME` and `NEXUS_PASSWORD` in your repository under **Settings $\rightarrow$ Secrets and variables $\rightarrow$ Actions**:
  ```yaml
  - name: Publish to Sonatype Nexus
    env:
      NEXUS_USERNAME: ${{ secrets.NEXUS_USERNAME }}
      NEXUS_PASSWORD: ${{ secrets.NEXUS_PASSWORD }}
    run: ./gradlew :istad-common:istad-common-domain:publish
  ```

* **GitLab CI (`.gitlab-ci.yml`):**
  Store them in **Settings $\rightarrow$ CI/CD $\rightarrow$ Variables** (masked and protected):
  ```yaml
  publish_artifact:
    stage: deploy
    variables:
      NEXUS_USERNAME: $NEXUS_USERNAME
      NEXUS_PASSWORD: $NEXUS_PASSWORD
    script:
      - ./gradlew :istad-common:istad-common-domain:publish
  ```

---

#### 4. Alternative: Developer Home `gradle.properties` (Recommended for Local Dev)
If you prefer not to manage environment variables in terminals, Gradle allows storing private credentials in your personal user directory. **This file lives outside the git repository and will never be committed:**

File Path: `C:\Users\<Your-Username>\.gradle\gradle.properties`

```properties
nexus.username=admin
nexus.password=your_actual_nexus_password
```

Gradle will automatically inject these into `providers.gradleProperty("nexus.username")`.

---

### Step 1.2: Configure Gradle Publishing

In your project, the publishing convention is defined in [build-logic/src/main/groovy/java-publishcation.gradle](file:///D:/ISTAD/microservices/istad-ite-project/build-logic/src/main/groovy/java-publishcation.gradle) and applied to [istad-common-domain/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-common-domain/build.gradle):

#### In [istad-common-domain/build.gradle](file:///D:/ISTAD/microservices/istad-ite-project/istad-common/istad-common-domain/build.gradle):
```groovy
plugins {
    id 'java-common-conventions'
    id 'java-publishcation' // Applies maven-publish configured for Nexus
}

group = 'kh.edu.istad'
version = '1.0.0' // Set the version you want to release
```

#### Under the hood in [java-publishcation.gradle](file:///D:/ISTAD/microservices/istad-ite-project/build-logic/src/main/groovy/java-publishcation.gradle):
```groovy
plugins {
    id 'maven-publish'
}

group = 'kh.edu.istad'

publishing {
    repositories {
        maven {
            name = "Nexus"
            def releasesRepoUrl = uri("http://localhost:28081/repository/maven-releases/")
            def snapshotsRepoUrl = uri("http://localhost:28081/repository/maven-snapshots/")
            
            // Routes to releases or snapshots depending on version suffix
            url = version.toString().endsWith('SNAPSHOT') ? snapshotsRepoUrl : releasesRepoUrl
            allowInsecureProtocol = true // For local development over HTTP

            credentials {
                username = System.getenv("NEXUS_USERNAME") ?: providers.gradleProperty("nexus.username").getOrNull() ?: "admin"
                password = System.getenv("NEXUS_PASSWORD") ?: providers.gradleProperty("nexus.password").getOrNull() ?: "vathanak"
            }
        }
    }
    publications {
        mavenJava(MavenPublication) {
            from(components.java)
        }
    }
}
```

---

### Step 1.3: Run the Publish Command

From the root project directory, run:

```powershell
.\gradlew.bat :istad-common:istad-common-domain:publish
```

**Successful Output:**
```text
> Task :istad-common:istad-common-domain:compileJava UP-TO-DATE
> Task :istad-common:istad-common-domain:jar
> Task :istad-common:istad-common-domain:generateMetadataFileForMavenJavaPublication
> Task :istad-common:istad-common-domain:generatePomFileForMavenJavaPublication
> Task :istad-common:istad-common-domain:publishMavenJavaPublicationToNexusRepository
> Task :istad-common:istad-common-domain:publish

BUILD SUCCESSFUL in 5s
```

---

### Step 1.4: Verify the Artifact in Nexus

1. **Nexus Web UI:**
   * Open [http://localhost:28081](http://localhost:28081) in your browser.
   * Navigate to: **Browse** $\rightarrow$ **Browse** $\rightarrow$ **`maven-releases`**.
   * Expand the folders: `kh` $\rightarrow$ `edu` $\rightarrow$ `istad` $\rightarrow$ `istad-common-domain` $\rightarrow$ `1.0.0`.
   * You will see:
     * `istad-common-domain-1.0.0.jar`
     * `istad-common-domain-1.0.0.pom`
     * `istad-common-domain-1.0.0.module`
     * SHA-1, SHA-256, and MD5 checksums.

2. **Verify via REST API:**
   ```powershell
   curl.exe -s -u "admin:vathanak" http://localhost:28081/service/rest/v1/search?name=istad-common-domain
   ```

---

## Part 2: How Another Microservice Consumes It from Nexus

When another microservice (e.g. `customer-services`, `order-services`, or a separate repo) needs `istad-common-domain`:

### Step 2.1: Add Nexus to the Service's Repositories

Configure the Nexus Group Repository (`maven-public`) in the consumer's `settings.gradle` or `build.gradle`:

#### In [microservices/customer-services/settings.gradle](file:///D:/ISTAD/microservices/istad-ite-project/microservices/customer-services/settings.gradle):
```groovy
dependencyResolutionManagement {
    repositories {
        maven {
            name = "NexusPublic"
            url = uri("http://localhost:28081/repository/maven-public/")
            allowInsecureProtocol = true
        }
        mavenCentral()
    }
}
```

*Using `maven-public` is recommended because it groups both your internal hosted libraries (`istad-common-domain`) and external proxied libraries (`spring-boot`, `lombok`, etc.) under one URL.*

---

### Step 2.2: Declare the Dependency

You have three standard ways to declare the dependency in your consumer service:

#### Method A: Direct Declaration
In `customer-service-domain/customer-domain-core/build.gradle`:
```groovy
dependencies {
    api 'kh.edu.istad:istad-common-domain:1.0.0'
}
```

#### Method B: Via Version Catalog (`libs.versions.toml`)
In [gradle/libs.versions.toml](file:///D:/ISTAD/microservices/istad-ite-project/gradle/libs.versions.toml):
```toml
[libraries]
istad-common-domain = { module = "kh.edu.istad:istad-common-domain", version = "1.0.0" }
```
Then in `customer-domain-core/build.gradle`:
```groovy
dependencies {
    api libs.istad.common.domain
}
```

#### Method C: Via Centralized BOM (`istad-platform-bom`)
If your consumer imports the platform BOM:
```groovy
dependencies {
    // 1. Import BOM from Nexus
    api platform('kh.edu.istad:istad-platform-bom:1.0.0')

    // 2. Declare dependency WITHOUT specifying individual version
    api 'kh.edu.istad:istad-common-domain'
}
```

---

### Step 2.3: Verify Dependency Resolution

Run Gradle dependency insight to confirm the artifact is downloaded from Nexus:

```powershell
.\gradlew.bat :microservices:customer-services:customer-service-domain:customer-domain-core:dependencies --configuration compileClasspath
```

**Expected Result (Standalone from Nexus):**
```text
compileClasspath - Compile classpath for source set 'main'.
\--- kh.edu.istad:istad-common-domain:1.0.0
```

---

## Part 3: Understanding "In Project" vs "From Nexus"

### How Gradle chooses between Local Code and Nexus:

| Environment / Mode | Behavior | Why? |
| :--- | :--- | :--- |
| **Local Monorepo Development** | Uses **In Project** (`project ':istad-common:istad-common-domain'`) | Because root [settings.gradle](file:///D:/ISTAD/microservices/istad-ite-project/settings.gradle) contains `includeBuild 'istad-common'`. Gradle automatically substitutes binary dependencies with local source projects. |
| **CI/CD Pipeline or Separate Git Repo** | Downloads **From Nexus** (`kh.edu.istad:istad-common-domain:1.0.0.jar`) | Because `customer-service` is built by itself without `includeBuild 'istad-common'`. It resolves the artifact over HTTP from Nexus. |
| **Simulating Nexus resolution locally** | Comment out `includeBuild 'istad-common'` in root `settings.gradle` | Forces Gradle to ignore local source code and fetch the compiled `.jar` from Nexus. |

---

## Part 4: Releasing Updates (Release vs SNAPSHOT)

When making code changes to `istad-common-domain`:

1. **For active development:**
   * Set version to `1.0.1-SNAPSHOT`.
   * Run `.\gradlew.bat :istad-common:istad-common-domain:publish`.
   * Published to: `http://localhost:28081/repository/maven-snapshots/`.
   * Can be re-published and updated repeatedly.

2. **For production releases:**
   * Set version to `1.0.1` (no `-SNAPSHOT`).
   * Run `.\gradlew.bat :istad-common:istad-common-domain:publish`.
   * Published to: `http://localhost:28081/repository/maven-releases/`.
   * Once published, a release version is immutable and should not be changed.
