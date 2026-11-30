# 🎬 Video Demo & Presentation Script: Sonatype Nexus, Proxy Caching & Gradle BOM

> **Project:** ISTAD Microservices Architecture (`istad-ite-project`)  
> **Topic:** Sonatype Nexus Artifact Management, Proxy Caching, and Java Platform BOM  
> **Estimated Duration:** 6 – 8 Minutes  
> **Target Audience:** Evaluators, Instructors, and Technical Reviewers  
> **Submission Deadline:** 11:59 AM, 20 Nov 2026  

---

## 🖥️ Screen & Environment Setup (Before Hitting Record)

1. **Browser Tabs (Google Chrome / Brave):**
   * Tab 1: [http://localhost:28081](http://localhost:28081) — Logged in as `admin`. Navigate to **Browse** $\rightarrow$ **Browse**.
   * Tab 2: [http://localhost:9091/swagger-ui.html](http://localhost:9091/swagger-ui.html) (Optional, for demonstrating Swagger).
2. **Terminal (PowerShell / Windows Terminal):**
   * Split into 2 panes or clear screen (`cls`) ready in project directory: `D:\ISTAD\microservices\istad-ite-project`.
3. **IDE (IntelliJ IDEA):**
   * Project tree expanded to show:
     * `build-logic/src/main/groovy/java-publishcation.gradle`
     * `istad-common/istad-common-domain/build.gradle`
     * `istad-common/istad-platform-bom/build.gradle`
     * `microservices/customer-services/customer-service-domain/customer-domain-core/build.gradle`
     * `microservices/customer-services/customer-service-main/build.gradle`
   * Open the **Gradle Tool Window** on the right side.

---

## ⏱️ Video Timeline Breakdown

| Section | Topic | Duration |
| :--- | :--- | :--- |
| **Scene 0** | Introduction & Overview | 0:30 |
| **Scene 1** | Task 1: Publishing Java Artifacts to Nexus Hosted Repository | 2:30 |
| **Scene 2** | Task 2: Using Nexus as a Proxy & Caching Dependencies | 2:00 |
| **Scene 3** | Task 3: Creating, Publishing, and Consuming a Gradle BOM | 2:30 |
| **Scene 4** | Summary & Defense Q&A Tips | 1:00 |

---

# 🎬 Complete Scene-by-Scene Script

---

### Scene 0: Introduction & Overview (0:00 - 0:30)

#### 🎥 What to Show on Screen:
* Display IntelliJ IDEA with the root workspace `istad-ite-project`.
* Briefly highlight the three core directories: `deployment/nexus`, `istad-common`, and `microservices`.

#### 🎙️ Voiceover / What to Say:
> *"Hello teachers and evaluators! Today, I am going to demonstrate the enterprise artifact and dependency management architecture for our ISTAD Microservices platform.*
>
> *In this demo, I will walk you through three core deliverables:*
> *1. **First**, compiling and publishing our reusable Java libraries—such as `istad-common-domain` and `istad-common-swagger`—to a self-hosted **Sonatype Nexus Repository**.*
> *2. **Second**, configuring Nexus as a **Proxy Repository** for Maven Central to enable intelligent local caching, 10x faster builds, and offline resilience.*
> *3. **Third**, using Gradle’s **Java Platform Plugin** to build, publish, and consume a centralized **BOM (Bill of Materials)** to govern library versions across all microservices and eliminate version conflicts.*
>
> *Let's get started!"*

---

### Scene 1: Task 1 - Publishing Java Artifacts to Nexus (0:30 - 3:00)

#### Step 1.1: Nexus Infrastructure & Architecture

#### 🎥 What to Show on Screen:
* Open `deployment/nexus/docker-compose.yaml`.
* Switch to browser at `http://localhost:28081` showing Nexus 3 Community edition running.

#### 🎙️ Voiceover / What to Say:
> *"First, let's look at our Nexus deployment. In `deployment/nexus/docker-compose.yaml`, Sonatype Nexus 3 runs in a Docker container mapped to host port `28081` with persistent volume storage.*
>
> *In Nexus, we utilize three repository types:*
> - *`maven-releases`: A Hosted repository for internal stable releases like `1.0.0`.*
> - *`maven-snapshots`: A Hosted repository for active development builds.*
> - *`maven-public`: A Group repository that bundles all internal hosted libraries and external proxies under one unified URL."*

---

#### Step 1.2: Centralized Convention Plugin (`java-publishcation.gradle`)

#### 🎥 What to Show on Screen:
* Open `build-logic/src/main/groovy/java-publishcation.gradle`.

#### 🎙️ Voiceover / What to Say:
> *"Instead of copy-pasting 30 lines of publication boilerplate into every single module, we follow the modern Gradle standard: **Convention Plugins** inside `build-logic`.*
>
> *Notice three key architectural designs in `java-publishcation.gradle`:*
> *1. **Security:** Credentials are resolved securely with fallback chaining—checking OS environment variables first, then user-level `gradle.properties`, never exposing hardcoded secrets in Git.*
> *2. **Dynamic Routing:** It checks if the version ends with `-SNAPSHOT`. Releases go directly to `maven-releases`, while snapshots route to `maven-snapshots`.*
> *3. **Dynamic ArtifactId:** By publishing `from(components.java)` without hardcoding the artifact name, Gradle automatically names the artifact after the folder—such as `istad-common-domain` or `istad-common-swagger`."*

---

#### Step 1.3: Publishing the Artifacts via Terminal

#### 🎥 What to Show on Screen:
* Open `istad-common/istad-common-domain/build.gradle` and show `plugins { id 'java-publishcation' }`.
* Open PowerShell in `D:\ISTAD\microservices\istad-ite-project\istad-common`.
* Run the publish command:
  ```powershell
  .\gradlew.bat :istad-common-domain:publish
  .\gradlew.bat :istad-common-swagger:publish
  ```

#### 🎙️ Voiceover / What to Say:
> *"Now let's build and publish both `istad-common-domain` and `istad-common-swagger`. In each subproject, all we need is `id 'java-publishcation'`.*
>
> *I run `.\gradlew.bat :istad-common-domain:publish` and `.\gradlew.bat :istad-common-swagger:publish`.*
>
> *Gradle compiles the Java code, generates the Maven POM file, packages the `.jar`, and uploads the artifacts along with MD5 and SHA checksums directly to our Nexus server. As you can see: **BUILD SUCCESSFUL**."*

---

#### Step 1.4: Verifying Artifacts in Nexus Web UI

#### 🎥 What to Show on Screen:
* Switch to browser `http://localhost:28081`.
* Click **Browse** $\rightarrow$ **Browse** $\rightarrow$ **`maven-releases`**.
* Expand: `kh` $\rightarrow$ `edu` $\rightarrow$ `istad` $\rightarrow$ `istad-common-domain` $\rightarrow$ `1.0.0`.
* Expand: `kh` $\rightarrow$ `edu` $\rightarrow$ `istad` $\rightarrow$ `istad-common-swagger` $\rightarrow$ `1.0.0`.

#### 🎙️ Voiceover / What to Say:
> *"Let's verify on Nexus. Under `maven-releases` in the `kh/edu/istad` package, we see:*
> - *`istad-common-domain-1.0.0.jar`*
> - *`istad-common-swagger-1.0.0.jar`*
> - *Together with their `.pom`, `.module`, and integrity checksum files.*
> *Our artifacts are now securely stored in our enterprise private repository and ready to be consumed by any service."*

---

### Scene 2: Task 2 - Using Nexus as a Caching Proxy (3:00 - 5:00)

#### Step 2.1: The Proxy & Group Architecture

#### 🎥 What to Show on Screen:
* In Nexus Web UI, go to **Server Administration (Gear Icon)** $\rightarrow$ **Repository** $\rightarrow$ **Repositories**.
* Click on `maven-central` (Type: `proxy`, Remote URL: `https://repo.maven.apache.org/maven2/`).
* Click on `maven-public` (Type: `group`, Member repositories: `maven-releases`, `maven-central`, `maven-snapshots`).

#### 🎙️ Voiceover / What to Say:
> *"Now let's demonstrate Task 2: Using Nexus as a Caching Proxy.*
>
> *In production, having every developer and CI/CD runner download dependencies directly from the open internet creates huge latency and risks build failures if Maven Central is unreachable.*
>
> *Here, we configured `maven-central` as a **Proxy Repository** pointing to `repo.maven.apache.org`, and added it into the **`maven-public` Group Repository**. Every microservice in our project points exclusively to this `maven-public` endpoint."*

---

#### Step 2.2: Live Demonstration of Cache-Miss & Cache-Hit

#### 🎥 What to Show on Screen:
* Open PowerShell.
* Run a curl command to download an external dependency through Nexus:
  ```powershell
  curl.exe -s http://localhost:28081/repository/maven-public/org/apache/commons/commons-lang3/3.14.0/commons-lang3-3.14.0.jar -o test.jar
  ls test.jar
  ```
* Switch to Nexus Web UI: **Browse** $\rightarrow$ **`maven-central`** $\rightarrow$ expand `org/apache/commons/commons-lang3/3.14.0/`.

#### 🎙️ Voiceover / What to Say:
> *"Let's test the caching mechanism live. I'll request `commons-lang3:3.14.0` through the Nexus group URL.*
>
> *On the first request (a **Cache Miss**), Nexus fetches the 650KB JAR from the official Maven Central servers over the internet, streams it back to the client, and permanently caches it in its local Blobstore storage.*
>
> *Looking at Nexus under `maven-central`, we now see `commons-lang3-3.14.0.jar` is stored directly on our local disk.*
>
> *On any future build by any microservice or team member (a **Cache Hit**), the download is served directly from the local network in milliseconds with zero internet traffic.*
>
> *This provides three huge benefits: dramatic bandwidth savings, up to 10x faster build times, and offline build resilience."*

---

### Scene 3: Task 3 - Creating, Publishing, and Using a Gradle BOM (5:00 - 7:30)

#### Step 3.1: Why Microservices Need a BOM (The Problem)

#### 🎥 What to Show on Screen:
* Open `istad-common/istad-platform-bom/build.gradle`.

#### 🎙️ Voiceover / What to Say:
> *"Now for Task 3: Centralized Dependency Governance using a **BOM (Bill of Materials)**.*
>
> *In microservices, if Service A uses `common-domain:1.0.0` and Service B uses `common-domain:1.0.2`, data serialization breaks and causes 'Jar Hell'.*
>
> *To solve this, we created a dedicated module called `istad-platform-bom` using Gradle's official **Java Platform Plugin** (`id 'java-platform'`)."*

---

#### Step 3.2: Inspecting the BOM Constraints

#### 🎥 What to Show on Screen:
* Highlight lines 13-27 of `istad-common/istad-platform-bom/build.gradle`:
  ```groovy
  dependencies {
      constraints {
          api 'kh.edu.istad:istad-common-domain:1.0.0'
          api 'kh.edu.istad:istad-common-swagger:1.0.0'
          api 'kh.edu.istad:istad-common-webflux:1.0.0'
          api 'org.apache.commons:commons-lang3:3.14.0'
      }
  }
  ```

#### 🎙️ Voiceover / What to Say:
> *"Notice that this module contains **no Java source code** and compiles **no JAR file**. It is a pure platform specification.*
>
> *Inside the `constraints` block, we lock and enforce the exact approved version for every shared ISTAD module and common third-party libraries."*

---

#### Step 3.3: Publishing the BOM to Nexus

#### 🎥 What to Show on Screen:
* Run the publish command in PowerShell:
  ```powershell
  .\gradlew.bat :istad-platform-bom:publish
  ```
* Switch to browser Nexus: **`maven-releases`** $\rightarrow$ `kh/edu/istad/istad-platform-bom/1.0.0/`.
* Show that it contains `istad-platform-bom-1.0.0.pom` (packaging type: `pom`).

#### 🎙️ Voiceover / What to Say:
> *"We publish the BOM to Nexus using `.\gradlew.bat :istad-platform-bom:publish`.*
>
> *In Nexus, we see `istad-platform-bom-1.0.0.pom`. When examined, all Gradle constraints are converted into standard Maven `<dependencyManagement>` tags, making it compatible across both Gradle and Maven projects."*

---

#### Step 3.4: Consuming the BOM in `customer-services` (The Proof)

#### 🎥 What to Show on Screen:
* Open `microservices/customer-services/customer-service-domain/customer-domain-core/build.gradle`.
* Highlight lines 5-10:
  ```groovy
  dependencies {
      api platform(libs.istad.platform.bom)
      api 'kh.edu.istad:istad-common-domain' // NO VERSION!
  }
  ```
* Open `microservices/customer-services/customer-service-main/build.gradle`.
* Highlight lines 9-14:
  ```groovy
  dependencies {
      implementation platform(libs.istad.platform.bom)
      implementation 'kh.edu.istad:istad-common-swagger' // NO VERSION!
  }
  ```
* In IntelliJ IDEA, open the **Gradle tool window** $\rightarrow$ `customer-services` $\rightarrow$ `customer-domain-core` $\rightarrow$ **Dependencies** $\rightarrow$ **`compileClasspath`**.

#### 🎙️ Voiceover / What to Say:
> *"Now look at how clean our consumer microservices become!*
>
> *In `customer-domain-core`, we simply import the BOM with `api platform(libs.istad.platform.bom)`.*
>
> *Notice that when we declare `'kh.edu.istad:istad-common-domain'` and `'kh.edu.istad:istad-common-swagger'`, **there are NO version numbers specified!***
>
> *Looking at Gradle's dependency tree, we see:*
> ```text
> +--- kh.edu.istad:istad-platform-bom:1.0.0
> |    +--- kh.edu.istad:istad-common-domain:1.0.0 (c)
> |    \--- kh.edu.istad:istad-common-swagger:1.0.0 (c)
> \--- kh.edu.istad:istad-common-domain -> 1.0.0
> ```
> *The `(c)` symbol confirms that the version is strictly governed and enforced by our Nexus-hosted BOM.*
>
> *If we ever need to update versions across 20 microservices, we only change the version once in `istad-platform-bom`, publish it, and every service receives the update automatically."*

---

### Scene 4: Conclusion & Defense Q&A Tips (7:30 - 8:30)

#### 🎥 What to Show on Screen:
* Switch back to the root project view showing clean build status.

#### 🎙️ Voiceover / What to Say:
> *"To summarize:*
> *1. We established a secure, automated publishing pipeline to Sonatype Nexus using reusable convention plugins.*
> *2. We transformed Nexus into an intelligent proxy cache that boosts build performance and guarantees offline resilience.*
> *3. We implemented full dependency governance using a Gradle Java Platform BOM.*
>
> *Thank you very much for your time and attention! I am ready for any questions."*

---

## 💡 Evaluator & Teacher Q&A Defense Sheet

Prepare for these common questions from your instructors:

### Q1: *"Why did you use `java-platform` instead of the Spring dependency management plugin for your BOM?"*
* **Answer:** `java-platform` is Gradle's native, official mechanism for creating Bill of Materials. It produces pure, standardized Maven POMs without requiring external plugins, and integrates seamlessly with both Gradle and Maven consumers.

### Q2: *"What is the difference between `maven-releases` and `maven-snapshots` in Nexus?"*
* **Answer:** `maven-releases` stores immutable production builds (e.g., `1.0.0`). Once an artifact is published to releases, it cannot be modified or overwritten. `maven-snapshots` stores mutable development artifacts (e.g., `1.0.0-SNAPSHOT`), allowing developers to continuously test daily updates without incrementing the release version.

### Q3: *"Why did you point your microservices to `maven-public` instead of `maven-releases` or `maven-central`?"*
* **Answer:** `maven-public` is a **Group Repository**. It aggregates both our internal hosted repositories (`maven-releases`, `maven-snapshots`) and external proxied repositories (`maven-central`) into a single URL. This means our microservices only need to configure one single repository endpoint to fetch everything.

### Q4: *"How does Gradle decide between using local source code vs downloading from Nexus?"*
* **Answer:** In our root `settings.gradle`, we used Gradle Composite Builds (`includeBuild 'istad-common'`). When included, Gradle automatically performs **dependency substitution** to link local source files during monorepo development. In independent microservice builds or CI/CD pipelines where `istad-common` is not included, Gradle seamlessly fetches the compiled JAR from Nexus over HTTP.
