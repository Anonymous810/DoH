# Dominance of Headers (DoH)

Browser extensions are third-party applications that extend browser functionality by accessing powerful APIs and executing across multiple websites. Browsers isolate extensions from webpages to mitigate risks, and many security extensions rely on this isolation for trusted execution. However, this model does not prevent interference between co-installed extensions. In particular, a malicious extension can tamper with website data, indirectly influencing the behavior of a security extension and undermining its guarantees.

In this work, we characterize this class of indirect data interference attacks on security extensions. We demonstrate practical exploits against a state-of-the-art approach for extension runtime isolation, showing that isolating extension code and data alone is insufficient when inputs remain prone to manipulation by other extensions.

To address this problem, we propose Dominance over Headers (DoH), a backward-compatible paradigm that enables servers to restrict sensitive data to specific extensions. Doh leverages simple HTTPS header annotations and symmetric cryptography, enforced by the browser, to ensure that only designated extensions can access protected responses. This prevents other co-installed extensions from observing or tampering with security-sensitive data, while keeping content available to the browser and user.

## Directory Structure
    ├── DoH_chrome_141.0.7355.0_version_(old)
    │   ├── chrome
    |   |   └── browser
    |   |       └── extensions
    │   └── extensions
    │       └── browser
    |           └── apis
    |               └── web_request
    ├── imgs
    ├── src
    │   └── extensions
    │       └── browser
    |           └── apis
    |               └── web_request
    ├── test_extensions
    |   ├── Anti-spoofing_extensions
    |   |   ├── baseline_update
    |   |   ├── spoofed_extension_id
    |   |   └── Spoofing_baseline_extension
    |   ├── decNetReq_testing
    |   ├── Net_Service_timers
    |   |   ├── completed
    |   |   ├── headers_received
    |   |   └── response_started
    |   ├── observer
    |   ├── page_timer
    |   ├── reloader
    |   ├── WebEnclave_attacks
    |   |   ├── conditional_replace
    |   |   ├── delayed_replace
    |   |   ├── reference_hash_modification
    |   |   └── sequential_replace
    └──test_networks
        ├── demo_website
        |   ├── DoH_server
        |   |   └── html
        |   ├── enclave_server
        |   |   └── html
        |   ├── mysql_db
        |   └── standard_server
        |       └── html
        ├── DoH_test_network
        |   ├── Evaluation_network
        |   |   ├── multiple_element_sites
        |   |   |   ├── text_1_element
        |   |   |   |   └── html
        |   |   |   ├── text_10_element
        |   |   |   |   └── html
        |   |   |   ├── text_100_element
        |   |   |   |   └── html
        |   |   |   └── text_1000_element
        |   |   |         └── html
        |   |   ├── server_side
        |   |   |   ├── multiple_ext
        |   |   |   |   └── html
        |   |   |   └── single_ext
        |   |   |         └── html
        |   |   └── single_element_sites
        |   |       ├── text_1KB
        |   |       |   └── html
        |   |       ├── text_1MB
        |   |       |   └── html
        |   |       ├── text_10KB
        |   |       |   └── html
        |   |       ├── text_100B
        |   |       |   └── html
        |   |       └── text_100KB
        |   |             └── html
        |   └──POC_network
        |       ├── decNetReq_test_server
        |       |   └── html
        |       ├── server_1
        |       |   └── html
        |       ├── server_2
        |       |   └── html
        |       ├── server_3
        |       |   └── html
        |       ├── server_4
        |       |   └── html
        |       └── server_5
        |           └── html
        └── webenclave_attacks
            ├── mysql_db
            ├── node_server
            |   └── html
            ├── node_server_2
            |   └── html
            ├── node_server_3
            |   └── html
            └── realistic_server
                └── html

### Further Details

- src - This directory contains only the DoH-modified Chromium files. It represents the src directory in a Chromium build and mimics the actual directory structure of Chromium. As such, the layout of this directory helps locate the files that must be replaced within the actual Chromium build.
- DoH_chrome_141.0.7355.0_version_(old) - This directory contains an old implementation of the DoH prototype for an older version of Chromium with a slightly different structure
- test_extensions - This directory contains all of the test extensions used throughout this work. A quick summary of each extension can be found in the [Test Extension Summary](#test-extensions-summary) section.
- test_networks - This directory contains all the test networks used throughout this work. A summary of each network and what devices exist in each network can be found in the [Test Networks Summary](#test-networks-summary) section.

## Setting Up the Chromium Prototype

We built DoH atop Chromium Version 141.0.7355.0. As such, in order to test DoH's prototype, you will first need to install Chromium's development build. Chromium's installation instructions can be found on the Chromium Docs server [here](https://chromium.googlesource.com/chromium/src/+/main/docs/linux/build_instructions.md). However, due to the rapid release cycle of modern browsers, Chromium has been updated several times over the course of this work. While DoH's underlying design will work in these newer systems, changes to Chromium's internal structure prevent our implementations from being directly transferable. Due to this, you will all need to revert to a prior Chromium build for testing. The instructions on how to revert Chromium are also available in Chromium's documentation [here](https://chromium.googlesource.com/chromium/src/+/main/docs/building_old_revisions.md). For ease, we also describe how to install and configure Chromium. It is important to note that we specifically discuss the instructions for installing Chromium on Linux. Instructions for other operating systems can be found [here](https://chromium.googlesource.com/chromium/src/+/main/docs/get_the_code.md).

### System Requirements

We built DoH's prototype on an Ubuntu 22.04 machine running between 1.6 and 6.6 GHz with 32GB of RAM. In general, installing and building Chromium requires:
  
  - A 64-bit machine
  - 8GB of RAM (16GB+ is recommended)
  - At least 100GB of disk space
  - Git
  - Python v3.8+

### Downloading Chromium

#### Install `depot_tools`

To install Chromium, you must first grab Chromium's `depot_tools` repository. To do this, run:

    git clone https://chromium.googlesource.com/chromium/tools/depot_tools.git

The repository contains all the binaries used to pull, configure, and build Chromium. After cloning the repository, you will need to add the directory to your `PATH` variable. You can do this by running the following:

    export PATH="path/to/depot_tools:$PATH"

If you cloned the `depot_tools` in your home directory, use either the full path to the directory or `${HOME}/depot_tools` when adding it to your `PATH`.You will also need to re-add the `depot_tools` directory to your `PATH` variable for each new terminal you open (if you plan to run Chromium with it).

#### Clone Chromium

With the tools installed, you can now clone Chromium. First, navigate to whichever directory you want to store Chromium in. In this directory, run:

    fetch --nohooks chromium

This will pull the current developer build of Chromium. Given Chromium's size, cloning the code base can take anywhere from 30 minutes to a few hours. For us, this step normally took 50~60 minutes on average. Once downloaded, navigate to the newly created `src` directory:
 
    cd src

**Note:** When pulling the Chromium code base, we have sometimes had errors during the final processing step where certain files fail to download/synchronize. If this happens, it is okay for now. We discuss how to fix these issues later in the installation process.

#### Install Chromium's dependencies

The src directory should contain all the needed files to build and run Chromium. However, before you can run the browser, you need to install its dependencies. To do this, run:

    ./build/install-build-deps.sh

After the script finishes, you will also need to download additional Chromium binaries by running:
  
    gclient runhooks

**Note:** When running this command, we have occasionally seen the terminal begin to hang. If this occurs, pressing Enter in the terminal should cause the download to continue

**Note:** If the `fetch` command from the prior section ran into a problem, the `gclient` command may fail. If this occurs, repeatedly run the command:

    gclient sync 

until all missing files have been installed. Once all the files are present, attempt to run the `gclient runhooks` command again. If all goes well, it should succeed. However, if the problem persists, you may need to delete the whole directory and attempt to fetch Chromium again.

#### Building Chromium (**Optional**)

With the dependencies installed, you are now able to build and run Chromium. You can do this to ensure that Chromium is properly installed; however, as we need to revert Chromium to an older build, it is not necessary to build the browser yet. If you do want to build the browser, first run:

    gn gen out/Default

This will generate a build directory for the project and all the necessary `.ninja` files to build Chromium. Once generated, run:

    autoninja -C out/Default chrome

This will then begin building the browser. As it is the first time Chromium is being built, the command must compile the entire browser. As such, this step will take a few hours to complete. Further, building Chromium can be resource-intensive, so you may want to wait to build the browser until overnight or some other point where it won't interfere with anything else you are working on. Once Chromium has been built, you can run the browser by running the following command:

    out/Default/chrome

**Note:** Building Chromium may sometimes crash or be killed by the OS due to resource constraints. If this happens, it's perfectly fine. Simply rerun the `autoninja` command, and the build will pick up roughly where it had left off.

### Reverting Chromium

Now that you have the newest version of Chromium downloaded (and potentially built), it's time to roll back to version 160.0.8174.0.

#### Revert `depot_tools` (**If Necessary**)

More modern versions of `depot_tools` may be compatible with Chromium 141.0.7355.0. However, if you encounter an issue with any of the `depot_tool` commands (or just to be safe), you may need to roll the tools back to an earlier version that is in line with our target Chromium build. To do this, navigate to the `depot_tools` directory and run:

    git checkout $(git rev-list -n 1 --before="2026-20-11 03:59:07 -0700" main)
    export DEPOT_TOOLS_UPDATE=0

This will roll the tools back to the original version of the tools used when implementing DoH. Along with this, setting `DEPOT_TOOLS_UPDATE=0` simply prevents later steps from updating the `depot_tools` directory back to the current version.

#### Revert Chromium

In your Chromium build's `src` directory, run:

    git checkout dd300786a58e9cb12de537f6979ba7ab018ab93b

This will revert the repository to the commit used when implementing DoH. Along with this, you will also need to update Chromium's dependencies. For this, first run:

    git clean -ffd

This will remove any unneeded or unused files from the directory. Continue to re-run this command until it finds nothing to remove. Once the repository is cleaned, you will need to remove any unused dependencies. To do this, run:

     gclient sync -D --force --reset

Once the dependencies have been removed, re-run the dependency install script to properly configure the repository. To do this, run:

     ./build/install-build-deps.sh

#### Build Chromium

With Chromium reverted to the correct build, it is finally time to build the browser. If you have not already done so, generate the build directory with:

    gn gen out/Default

Then build Chromium with:

    autoninja -C out/Default chrome

Regardless of prior builds, reverting the browser will require the whole repository to be rebuilt. Therefore, this step will likely take a few hours to run. Once built, start Chromium by running:

     out/Default/chrome

Once the browser opens, you can check that you are running the correct version by clicking the three dots at the top right corner of the screen and selecting "About Chromium". On the next page, the Chromium version should be listed as 160.0.8174.0.

#### Fixing Crashes 

When reverting from modern Chromium builds, we ran into some stability issues. Namely, after a few minutes, the browser would throw the following SQL error and crash:

    SQL compilation error: no such column: length. Statement: SELECT AVG(length) FROM (SELECT length FROM per_origin_mapping ORDER BY length LIMIT ? OFFSET ?)

This error stemmed from Chromium's existing database not rolling back with the rest of the browser. If this error occurs, you will need to delete your local Chromium profile. On Linux, this can be done by running:

    rm -r ~/.config/chromium

Deleting this folder will remove the database. Then, the next time you run Chromium, this profile will be rebuilt with the correct database.

### Adding DoH to Chromium

Now that Chromium is running, it is time to enable DoH's functionality. To do this, simply copy the files from the `src` directory in DoH's repository to their corresponding location in Chromium's `src` directory. DoH's directory mirrors that of Chromium to help you locate the correct files to replace. Once replaced, rebuild the browser with:

    autoninja -C out/Default chrome

As you've already built Chromium before, this command will only need to rebuild the modified files. As such, this should take significantly less time than prior builds. Once rebuilt, run Chromium with:

    out/Default/chrome

The easiest way to test that DoH was built correctly is with the `observer` test extension. Instructions on how to add test extensions to the browser and how to access their service worker can be found in sections [Manually Installing Test Extensions](#manually-installing-test-extensions) and [Accessing Extensions Service Workers](#accessing-extensions-service-workers), respectively. You will also need to start one of DoH's test servers. For simplicty, navigate to the `test_networks/DoH_test_network/Evaluation_network` directory and in a terminal run:

    sudo docker compose build
    sudo docker compose up

This will start a single test server running at 172.24.0.2. With both the test extensions and server ready, in Chromium, right-click the page and select "inspect".

<p align="center"><img src="imgs/verification_1.png"></p>

This will open Chromium's DevTools pane for the window. You can also open the pane by pressing Ctrl+Shift+I. In the DevTools, select the "Network" tab. If the "Network" tab is not present, hit the ">>" symbol and it should be present in the resulting dropdown menu. With the Network tab open, navigate to the test server (https://172.24.0.2). As the test server uses a self-signed certificate, Chromium will warn you that the connection is not private. Simply click "Advanced" and then "proceed to 172.24.0.2 (unsafe)". In the Network tab, you should see a request entry labeled "172.24.0.2". Click it. 

<p align="center"><img src="imgs/verification_2.png"></p>

This will open up information about the request. By default, Chromium should open to the headers summary for the request. In this summary, you should see the `ExtKeys` header sent by the server. 

<p align="center"><img src="imgs/verification_3.png"></p>

Switching to `observer`'s service worker, there should be three new pairs of output in the console.

<p align="center"><img src="imgs/verification_4.png"></p>

These represent the response headers the extension could see as part of the OnHeadersReceived, OnResponseStarted, and OnCompleted events. Expanding each array reveals that the `ExtKeys` header is not present in the event. As such, DoH's filtering is enabled, and DoH is installed properly.

<p align="center"><img src="imgs/verification_5.png"></p>
 
## DoH Formal Verification

We verify DoH's protocol using the Tamarin prover. As such, you will need to install the prover to verify our model. OS specific instructions on how to install Tamarin can be found on their [website](https://tamarin-prover.com/install.html). Once installed, you can launch the prover by running the following command in this directory (assuming you are using Linux):

    tamarin-prover interactive .

This will create a Tamarin server and load the DoH model specified by `DoH.spthy`. Once Tamarin has loaded, it will print the link `https://127.0.0.1:3001` to the terminal. Navigating to the link will take you to the Tamarin server's landing page. This page will list any theories the server has loaded, but as we only have one model, only DoH should be present. Click DoH

<p align="center"><img src="imgs/tamarin_landing_page.png"></p>

Clicking the theory will open a new page. This page is divided into two panels. The left panel contains information about the model, Tamarin's deconstructed/intermediate representation of the model, and the lemmas present in the model. The right panel displays detailed information about any option you select in the left panel.

<p align="center"><img src="imgs/tamarin_DoH_page.png"></p>

In the left panel, you should see 3 lemmas. The first two, TLS_Sanity and ExtensionSanity, are simple existence traces to demonstrate that it is actually possible to reach certain states within the model (i.e., receive a message from the server and decrypt the DoH-protected HTML). These serve to ensure the model actually runs rather than that it enforces any security properties. Instead, the security lemma discussed within the paper is the DataConfidentiality lemma. To verify that any lemma holds, first click the blue `sorry` underneath the lemma. Once selected, the right pane will show the current state of the proof and provide options on how to continue proving the lemma. While it is possible for proofs to be performed manually, for ease select `a. autoprove`. This will automatically verify the lemma for you.

<p align="center"><img src="imgs/tamarin_autoprove.png"></p>

After a few seconds, the proof should finish and the lemma in the left panel should turn green, indicating the lemma holds.

<p align="center"><img src="imgs/tamarin_holds.png"></p>

You can then repeat this for every lemma to ensure model correctness and that the DoH-protected data is never visible to the adversary.

<p align="center"><img src="imgs/tamarin_complete.png"></p>

## Testing DoH

In this section, we explain how to set up and perform all the experiments discussed throughout the paper. For simplicity, we will discuss some broader steps required by most (if not all) tests before discussing each scenario individually. While we discuss the test extensions and test servers needed for each test, a summary of all extensions and servers is available within the [Test Extensions Summary](#test-extensions-summary) and [Test Networks Summary](#test-networks-summary) sections.

### Common Setup

#### Manually Installing Test Extensions

The Majority of DoH's evaluation requires some form of test extension, whether that be to trigger certain browser functionality, record timing results, or simply automate the evaluation. To add these extensions to the browser, first click the three dots in the top right corner of Chromium. In the resulting dropdown menu, click "Extensions" and "Manage Extensions".

<p align="center"><img src="imgs/extension_install_1.png"></p>

This will bring you to Chromium's extension page. If you already have extensions installed in the browser, you can also access this page by clicking the puzzle piece next to the URL bar and selecting "Manage extensions".

<p align="center"><img src="imgs/extension_install_2.png"></p>

To install extensions manually, you will first need to enable developer mode. For this, simply click the "Developer mode" toggle on the top right of the screen.

<p align="center"><img src="imgs/extension_install_3.png"></p>

Once enabled, three buttons will appear on the top left of the window. Click "Load unpacked".

<p align="center"><img src="imgs/extension_install_4.png"></p>

This will open a file dialog. In the dialog, navigate to the `test_extensions` directory. Then click on the desired extension's folder and press select.

<p align="center"><img src="imgs/extension_install_5.png"></p>

This will load the extension in the browser. As a result, a new extension entry should be visible on the page.

<p align="center"><img src="imgs/extension_install_6.png"></p>

#### Accessing Extension's Service Workers

Some tests require access to the extension core itself to either view certain behavior or clean up the configuration between tests. To access an extension's service worker, navigate back to Chromium's extension page and locate the desired extension. On the extension's entry, you should see the line "inspect views service worker". It may also be labeled inactive. Click it.

<p align="center"><img src="imgs/extension_install_6.png"></p>

This will open a new Chromium window reflecting the inspect panel for the extension. This window allows us to monitor and interact with the extension, similar to inspecting a webpage.

<p align="center"><img src="imgs/service_worker_2.png"></p>

#### Safety Warnings

DoH only works over HTTPS connections. As such, every DoH-enabled server in the test_networks directory has a self-signed certificate to enable HTTPS connections. However, these certificates cause Chromium to flag the site as insecure. In response, Chromium will attempt to block you from reaching the site with a safety warning. To progress to the site, first select "Advanced".

<p align="center"><img src="imgs/warning_1.png"></p>

Then, in the new text, select "proceed to x.x.x.x(unsafe)".

<p align="center"><img src="imgs/warning_2.png"></p>

This will let you through to the page. Similarly, it will create an exception in Chromium, stopping this warning from occurring for an extended period of time. However, this still must be done for each new IP address visited.

#### Setting Extension IDs

As temporary extension IDs are based on a hash of the extensions file path, all IDs currently within the repository will not match your local version. As such, you will need to replace the extension IDs in each test with the appropriate IDs for your system. We will indicate where each ID must be updated in each test discussion. Extension IDs can be found on the extension entry on the extensions page.

<p align="center"><img src="imgs/extension_install_6.png"></p>

### Testing DeclarativeNetRequest API restrictions

To demonstrate that the DeclarativeNetRequest API cannot tamper with the `ExtKeys` header, you will need to add the `observer` and `decNetReq_testing` extensions to the browser. Once loaded, open both extensions' service workers. Similarly, you will need to start the `decNetReq_test_server` in the POC network. First, update the `res.header` line in the server's `app.js` file to use the correct ID for `observer`.

<p align="center"><img src="imgs/dnr_3.png"></p>

Then navigate to the `test_netwoks/DoH_test_network/POC_network` and run:

 sudo docker compose build
 sudo docker compose up

The `decNetReq_test_server` is configured to send a mock `ExtKeys` header to the `observer` extension. As such, the header should be visible when navigating to the website (https://172.21.0.7) 

<p align="center"><img src="imgs/dnr_2.png"></p>

The `decNetReq_testing` extension is configured with static, session, and dynamic rules that attempt to modify or remove the `ExtKeys` header. By default, the extension has all rules disabled. 

#### Static Rules

To test against the static ruleset, you will need to open the `decNetReq_testing` extension's manifest and switch `enabled: false` to true in the `declarative_net_request` entry. 

<p align="center"><img src="imgs/dnr_1.png"></p>

Then, in Chromium, open the extension page and find the extension's card on the page. On the card, press the refresh arrow to update the extensions configuration.

<p align="center"><img src="imgs/dnr_4.png"></p>

Now reload the test server. Looking at `observer`'s output, the `ExtKeys` header should be present and unchanged.

By default, the ruleset is configured to remove the `ExtKeys` header. To test modifying the header, copy one of the `operation: set, value` lines from `decNetReq_testings` background script and update the rule in `rules.json`. **NOTE:** The extension ID within the set operations value field must be updated to that of `observer`.

#### Session Rules

To test the session rules, first disable the static ruleset in the `decNetReq_testings` manifest if it isn't already. Then open the extension's background script and uncomment one of the `updateSessionRules` lines at the top of the file.

<p align="center"><img src="imgs/dnr_5.png"></p>

Next, reload the extension in Chromium and reload the test webpage. Once again, `observer` should still see the header, and the header should remain unchanged.

To remove the rule from the browser, simply close and relaunch Chromium

**NOTE:** The extension ID within the set operations value field must be updated to that of `observer`.

#### Dynamic Rules

Similar to session rules, first disable the static ruleset if it is not already. Then, uncomment one of the `updateDynamicRules` lines in the background script. 

<p align="center"><img src="imgs/dnr_6.png"></p>

Finally, refresh the extension in Chromium and reload the test page. Again, the `ExtKeys` header should be visible to `observer` and unchanged.

To remove the dynamic rule from the browser, open`decNetReq_testings`'s service worker and in the console run:

    chrome.declarativeNetRequest.updateDynamicRules({removeRuleIds: [1]})

**NOTE:** The extension ID within the set operations value field must be updated to that of `observer`.


### Testing Anti-Spoofing Functionality

To test that an adversary cannot use manually installed extensions to spoof legitimate extension IDs, you will need to use the extensions found within the `test_extensions/Anti-spoofing_extensions` directory. Do not add them to the browser yet.

#### Prevent Spoofing

To demonstrate that DoH prevents the spoofing of legitimate extensions, we use the NordPass® Password Manager & Digital Vault. First, navigate to the [extension](https://chromewebstore.google.com/detail/nordpass%C2%AE-password-manage/eiaeiblijfjekdanodkjadfinkhbfgcd) in the Chrome Web Store and click "Add to Chrome". The extension will open a new tab; just close it. Next, navigate to the Chromium extension page and attempt to load `spoofed_extension_id`. This should be denied as its ID collides with NordPass's, and an error is displayed.

<p align="center"><img src="imgs/spoof_1.png"></p>

You can use any extension you want for this test as long as you know its public key and update the key listed within the `spoofed_extension_id`'s manifest.

#### Preserving Benign Cases

While we want to prevent spoofing, DoH should not inhibit legitimate development. As such, DoH only prevents the overwriting of extensions if the extension being overwritten was installed from the Chrome Web Store. Thus, while official extensions cannot be overwritten locally, other manually installed extensions can. This preserves the ability to update these temporary extensions for development purposes. To demonstrate this, first add the `spoofing_baseline_extension` extension to the browser. This should create a new "Benign test" extension in the browser.

<p align="center"><img src="imgs/spoof_2.png"></p>

Then add the `baseline_update` extension to the browser. Once selected, "Benign test" should be replaced with "Benign test 2".

<p align="center"><img src="imgs/spoof_3.png"></p>

### Server-Side Testing

In this section, we discuss how to run all the experiments discussed in Section 6.2 of the DoH paper. For ease of cross-referencing, we label each section with its figure title when possible.

#### Element Size

We first discussed how the size of the DoH-protected data impacted the server's performance. These numbers were generated using the test servers within the `test_networks/DoH_test_network/Evaluation_network/single_element_sites` directory. Each server is configured to protect a different amount of data, from 100 bytes up to 1 megabyte. As the testing procedure for each site is the same, we only describe how to perform the test for one of the servers.

To evaluate how the size of the protected data impacts performance, first update the Evaluation networks `docker-compose.yaml` to use the correct test server.

<p align="center"><img src="imgs/server_1.png"></p>

Next, you will need to configure the server. Since each server is used for multiple tests, make sure the test server's `app.js` looks like this:

<p align="center"><img src="imgs/server_2.png"></p>


Note that we chose to show the `text_100B` server as it is used across the most tests and thus has the most chaotic implementation. The key things that must be present in any server for this test are the times array, the for loop, and the write function. The remainder of the server's configuration does not matter for these tests. Then, in the Evaluation network directory, run:

    sudo docker compose build
    sudo docker compose up

Finally, navigate to the test server at https://172.24.0.2. This will cause the server to repeat the encryption operation 10,000 times and log each time to a file called "results.txt" within the Encalve network directory.

#### Number of Elements

Next, we discussed how the number of encrypted elements impacted server performance. For these tests, we used the `server_side/single_ext` test server. Once again, first update the `docker-compose.yaml` to point to the appropriate server. Next, make sure the server is configured properly. The server should look like the following:

<p align="center"><img src="imgs/server_3.png"></p>

Unlike the prior tests, all four element tests are performed with the same server. As such, to choose how many elements are included in the page, you must update the read command on line 24 to use the appropriate HTML file. Then, restart the network with:

    sudo docker compose build
    sudo docker compose up

Now, unlike the previous tests, these tests time the entire request-handling functionality of the server, including sending the response. As a result, it cannot be simply looped like the Element Size tests. Instead, you will need to add the `reloader` extension to the browser. This extension will automatically reload the tab 10,000 times to generate all the data. Once loaded, navigate to https://172.24.0.2. On our machine, these tests took between 1.5 and 3 hours to run. Once finished, the data will be saved to a file called "results.txt" in the Evaluation network directory. 

**NOTE:** The `reloader` extension is not built to reset the loop count between runs. Instead, to reset the extension between tests, either refresh the extension on Chromium's extension page or restart the whole browser.

#### Number of Extensions

Finally, we timed how the number of unique extensions impacted server performance. Running these tests is almost identical to the previous section; however, these tests rely on the `server_side/multiple_ext` test server. Again, first update the `docker-compose.yaml` to use this site. Then ensure the server is configured per the following:

<p align="center"><img src="imgs/server_4.png"></p>

Once again, all four test cases use the same base server, and which test you are performing can be selected by updating the file passed to `readFile` on line 27 of the server. Then, start the server with: 

    sudo docker compose build
    sudo docker compose up

Finally, make sure that `reloader` is installed and ready before navigating to https://172.24.0.2. These tests, again, took us 1.5 and 3 hours each, and the results are saved to "results.txt" in the Evaluation network directory.

#### Latency per Elements

As discussed in the paper, we also used the `wrk` benchmarking tool to measure DoH's performance under load. You can install `wrk` with `apt` as follows:

    sudo apt-get install wrk

Similar to the prior element testing, our latency evaluation uses the `server-side/single_ext` test server. However, as `wrk` is timing the request latency for us, we no longer need the timing code in the server. As such, when testing with DoH enabled, the server should be configured like this:

<p align="center"><img src="imgs/server_5.png"></p>

Again, you can change the number of elements in the page by changing the filename in line 24. Once set up, you'll need to start the server. For these tests, we ran the server directly with Docker rather than through Docker Compose. This can be done by running the following:

    sudo docker build .
    sudo docker run -it -p X:443 CONTAINER /bin/bash

Where `X` is a port of your choosing and `CONTAINER` is the container ID generated by the previous build step. This will also open a shell in the container. In this shell, start the server with:

    node html/app.js

Once the server is running, you can begin the test by running `wrk` in another terminal as follows:

    wrk -t12 -cY -d15m https://IP:X/

Where `Y` is the number of concurrent users, `IP` is the IP address of your device, and `X` is the port previously chosen to map to the test container. **Note:** When testing with 1 connection, the number of threads (`-t`) must also be 1. After 15 minutes, `wrk` will print the results.

Finally, to calculate the baseline, the server should be configured as follows:

<p align="center"><img src="imgs/server_6.png"></p>

Where the number of elements is still controlled by the HTML file selected.

#### Latency per Extensions

As these tests again depend on the `wrk` utility, you will need to install it if it has not been installed already. Similar to the previous extension tests, this latency evaluation depends on the `server_side/multi_ext` test server. Once again, for these experiments, the timing functionality on the server can be disabled. As such, the server should be configured as follows:

<p align="center"><img src="imgs/server_7.png"></p>

To configure the number of unique extensions in the test, change which file is read on line 27. Once configured, use Docker to start the container.

    sudo docker build .
    sudo docker run -it -p X:443 CONTAINER /bin/bash

Inside the container, start the server with:

    node html/app.js

Finally, in a separate terminal, begin the test with:

    wrk -t12 -cY -d15m https://IP:X/

Where `Y` is the number of concurrent users, `IP` is the IP address of your device, and `X` is the port previously chosen to map to the test container. **Note:** When testing with 1 connection, the number of threads (`-t`) must also be 1.

For baseline numbers, the server should be configured as follows:

<p align="center"><img src="imgs/server_8.png"></p>

### Browser Testing

In this section, we discuss how to evaluate DoH's updated WebRequest event routing functionality (Section 6.3 of the paper). For this, we time how long it takes DoH's modified OnHeadersReceived, OnResponseStarted, and OnCompleted routers. As these behaviors only execute if there is an extension listening for the event, we also create three test extensions to support the evaluation. These extensions are `Net_Service_timers/headers_received`, `Net_Service_timers/response_started`, and `Net_Service_timers/completed`, respectively. These extensions must be loaded in the browser for their respective tests. Since these tests do not depend on the response body at all, we perform all tests against the `test_networks\DoH_test_network\Evaluation_network\single_element_sites\text_100B` test server. Similarly, as each event router contains an identical implementation of DoH's functionality, we only describe how to perform the evaluation of OnHeadersReceived. However, these instructions apply to the other routers as well.

#### Header Size

To test how the size of the `ExtKeys` header impacts the browser's performance, we need to be able to include arbitrary numbers of extensions in the header. As such, we include a for loop within the `text_100B` test server to generate fake extensions. For these tests, the server should be configured as follows:

<p align="center"><img src="imgs/browser_1.png"></p>

You can configure the number of fake entries to add to the header by editing the loop condition at line 56. This loop should always end 1 entry prior to the header size you want (i.e., 9, 99, 999). 

**NOTE:** You will need to update the extension ID at line 59 with the ID of the correct extension for the test. Similarly, you must also be sure to use the correct extension IDs for your browser.

With the server configured, ensure the `docker-compose.yaml` has the correct server selected and run:

    sudo docker compose build
    sudo docker compose up

Next, we need to configure the browser to record how long each operation takes. For this, open the `src/extensions/browser/api/web_request/extension_web_request_event_router.cc` file in your Chromium repository. Next, search the file for the OnHeadersReceived function. At the top of the function, you will find DoH's implementation surrounded by some timing code. Uncomment the code as such:

<p align="center"><img src="imgs/browser_2.png"></p>

Next, save the file and rebuild Chromium. For this, return to the `src` directory in Chromium and run:

    autoninja -C out/Default chrome

Now these tests' timing capabilities are designed to print each result to the console. Therefore, you will likely want to redirect Chromium's output to a file. This can be achieved by launching Chromium with:

    out/Default/chrome > output.txt 2>&1

Now with both Chromium and the server started, the last step is to make sure that the `reloader` extension is present in the browser. Once ready, navigate to https://172.24.0.2. These tests also take between 1.5 and 3 hours.

#### Number of Listeners

In these tests, we do not care about the size of the `ExtKeys` header. As such, you should set the loop condition at line 56 of `text_100B` to be `i<0` or comment out the loop entirely. Your server should look like this:

<p align="center"><img src="imgs/browser_1.png"></p>

**NOTE:** You will need to update the extension ID at line 59 with the ID of the correct extension for the test. Similarly, you must also be sure to use the correct extension IDs for your browser.

Once configured, restart the server with:
    
    sudo docker compose build
    sudo docker compose up

Next, you need to update Chromium to create a number of fake listeners for each event. To do this, uncomment the remaining timing code in `src/extensions/browser/api/web_request/extension_web_request_event_router.cc`. When done, your OnHeadersReceived function should look as follows:

<p align="center"><img src="imgs/browser_3.png"></p>

What this does is iterate some number of times, creating fake listeners. Then, on the final loop, it adds the actual listener to the end of the list, takes a timestamp, and runs the code. To configure the number of fake listeners, you need to change the loop condition at line 1197 and the if condition at line 1204. The loop condition should always be 1 less than the number of listeners in the test (i.e.,9, 99, 999). Similarly, the if condition should always be the final loop (i.e.,8, 98, 998). After configuring the loop, rebuild Chromium.

    autoninja -C out/Default chrome

Then start the browser.

    out/Default/chrome > output.txt 2>&1

Finally, make sure `reloader` is installed in the browser and visit https://172.24.0.2 to run the test.

#### Both

Assuming you've performed the prior two sections' tests before this, both the server and browser should contain all the necessary code for the test. As such, all you need to do is update the for loop on the server at line 56, restart the server, update the for loop and if condition at lines 1197 and 1204 in `src/extensions/browser/api/web_request/extension_web_request_event_router.cc`, rebuild and restart Chromuim, double check that `reloader` is ready, and visit https://172.24.0.2 to run the test.

### Page Testing 

In this section, we discuss how to perform the tests discussed in Section 6.4 of the DoH paper.

#### Element Size

The first tests we performed were to determine how the size of the DoH-protected data impacted the security extension's (and by proxy the webpage's) performance. These tests all rely on the `page_timer` extension. Rather than print a single value representing how long it took the extension to execute, `page_loader` prints three values: the start time, load time, and end time. The start and end times are timestamps representing when the extension began and finished executing. As such, they can be used to determine the extension's execution time. The load time is collected from Chromium's performance API and represents when the webpage finished loading. By comparing the end time to the load time, we can see how much longer it took the extension to finish after the page was technically loaded. Similar to the internal browser tests, this extension logs timing data by printing it to the console. Therefore, you will again want to start Chromium by running:

    out/Default/chrome > output.txt 2>&1

Next, add `page_timer` to the browser and take note of its extension ID. With the browser sorted, it's time to configure the test server. The Element Size tests are performed against the `test_networks/DoH_test_network/Evaluation_network/single_element_sites` test sites. First, make sure that the `docker-compose.yaml` is pointing to the correct test server. Next, configure the server as follows:

<p align="center"><img src="imgs/page_1.png"></p>

Again, we display the `text_100B` configuration as it is the most confusing implementation. All other servers are cleaner, and thus the correct configuration should be easily recognizable from the `text_100B` configuration.

**NOTE:** You will need to update each server's `res.header` line with the appropriate `page_loader` ID for your browser.

Once finished, start the server.

    sudo docker compose build
    sudo docker compose up

Before starting the test, if `reloader` is still in the browser, disable it or remove it. `page_loader` is self-contained and will handle reloading the webpage on its own. Finally, navigate to https://172.24.0.2 to begin the test. Again, these tests take between 1.5 and 3 hours to run.

#### Number of Elements

Evaluating how the number of elements impacts extension performance is the final test case to use the `test_networks/DoH_test_network/Evaluation_network`. Specifically, these tests use the `multiple_element_sites/` test servers. Each server is already mostly configured. All you need to do is update the extension ID within the `website_html +=` and `res.header` lines to the correct `page_timer` ID for your browser. Once updated, start the server.

    sudo docker compose build
    sudo docker compose up

Then, from your Chromium's `src` directory, start Chromium.

    out/Default/chrome > output.txt 2>&1

Finally, make sure `page_loader` is loaded in the browser, `reloader` if present is turned off, and navigate to https://172.24.0.2.

#### WebEnclave Integration

The final tests performed in the paper were those evaluating DoH's impact on WebEnclave's performance. These tests were evaluated against the `test_networks/demo_website` network. This network contains test servers that mimic actual banking sites. Importantly, these sites support rudimentary user authentication. As such, we use WebEnclave to protect these login prompts.

These tests depend on three extensions: `WebEnclave/WebEnclave_V3`, `WebEnclave/WebEnclave_DoH`, and `test_extensions/web_enclave_timer`. `WebEnclave_V3` and `WebEnclave_DoH` represent baseline WebEnclave and our WebEnclave integration, respectively. More details about both extensions can be found in the [WebEnclave](#webenclave) section. To measure the performance of both extensions, we time how long it takes for the login prompt enclave to load. For this, we add some additional communication to WebEnclave's proxy page in order to tell the content script the enclave has loaded. The content script then forwards these results to `web_enclave_timer`. `web_enclave_timer` is a helper extension that both records the runtime measured by the other extensions, as well as reloads the page to automate testing. We built this functionality as a separate extension in order to minimize any changes made to the underlying WebEnclave implementation.

##### Baseline WebEnclave

To measure WebEnclave's performance alone, first start the demo website network. To do this, run the following command in the `test_networks/demo_website` directory:

    sudo docker compose build
    sudo docker compose up

Next, in Chromium's `src` directory, start Chromium

    out/Default/chrome > output.txt 2>&1

Once Chromium opens, add both `WebEnclave_V3` and `web_enclave_timer` to the browser. Then navigate to https://172.22.0.4 to begin the test. For us, this test took between 1 and 2 hours to run.

##### WebEnclave + DoH

To measure the performance of WebEnclave with DoH support, you first need to update the `test_network/demo_website/DoH_server/` to use the correct extension ID for `WebEnclave_DoH`. For the test, you only need to update the `<ext ext_id=>` tag in `index.html`. 

<p align="center"><img src="imgs/page_2.png"></p>

However, if you want to use the rest of the site, you will need to update the tag in `home.html` and `login.html` as well. When updated, restart the demo website network.
   
    sudo docker compose build
    sudo docker compose up

Once started, launch Chromium.

    out/Default/chrome > output.txt 2>&1

Then ensure `WebEnclave_V3` is disabled and that `WebEnclave_DoH` and `web_enclave_timer` are loaded. Finally, navigate to https://172.22.0.5 to run the test.

## WebEnclave Case Study

As discussed in the paper, we demonstrate cross-extension input manipulation attacks against the recent work [WebEnclave](https://github.com/webenclave/webenclave). For ease of reproducibility, we include WebEnclave's extension in this repository. The extension can be found within the "WebEnclave" directory.

### WebEnclave

The WebEnclave directory contains three versions of WebEnclave.

`WebEnclave` is the original security extension published alongside the [WebEnclave paper](https://ieeexplore.ieee.org/stamp/stamp.jsp?arnumber=9436026)

`WebEnclave_V3` is an updated version of WebEnclave that uses the extension Manifest V3 format. In 2025, Chrome/Chromium deprecated the old V2 format that WebEnclave was originally written in. Therefore, to allow WebEnclave to run in Chromium (the DoH prototype's browser), we updated the extension to the more modern format. This consisted of three main changes. First, we update the extension's manifest to use the appropriate keys, such as moving WebEnclave's host permissions to the new `host_permissions` key, as well as removing deprecated permissions like `WebRequestBlocking`. Second, as `WebRequestBlocking` is now deprecated, we update WebEnclave to use the `DeclarativeNetRequest` API to re-enable modification of the `Access-Control-Allow-Origin` header. This is implemented as a static ruleset declared within the manifest. Finally, we update the background script to both use Chromium's modern naming conventions as well as to transition the cookie handling behavior to use the `DeclarativeNetRequest` API. As such, we re-enable WebEnclave support within Chromium-based browsers with minimal code changes. 

`WebEnclave_DoH` is a modified version of WebEnclave that includes DoH support. For this, we build off the `WebEnclave_V3` base.

#### Test Network

The `test_networks/webenclave_attacks` network contains 4 test servers to demonstrate and evaluate the WebEnclave attacks discussed in Section 3.2 of the DoH paper. A description of each of the servers on the network can be found in Section [webenclave_attacks](#webenclave_attacks). However, as two sites are configurable, we discuss how to modify their configuration here.

The first server is `test_networks/webencalve_attacks/node_server`. This server can be configured to support an arbitrary number of enclaves. To set how many enclaves the server should create, edit the for loop at line 20 of the server's configuration

<p align="center"><img src="imgs/web_uh.png"></p>

The other configurable server is `test_networks/webenclave_attacks/node_server_2`. This server allows you to create an arbitrarily-sized enclave by editing the `repeatCount` command on line 18 of the server implementation.

<p align="center"><img src="imgs/web_3.png"></p>

#### Attacks

Each of the extensions discussed in Section 3.2 of the paper can be found in the `test_extensions/WebEnclave_attacks` directory. As such, to perform any of the attacks, launch the WebEnclave Attacks network by navigating to the network's directory and running:

    sudo docker compose build
    sudo docker compose up

Now these attacks can be performed with any browser; however, for consistency, we will continue to focus on Chromium. From Chromium's `src` directory, launch Chromium.

    out/Default/chrome

Next, add `WebEnclave_V3` and whichever attack you want to perform to the browser. Then navigate to any of the test sites to see the attack in action.

We highlight three important notes for these attacks. First, in the case the attack fails, and WebEnclave detects it (i.e., Sequential Replace with more than 1 enclave), WebEnclave will redirect you to the following error page:

<p align="center"><img src="imgs/web_1.png"></p>

Second, while there is a difference in the size of the webpage's text when in an enclave, it can sometimes be hard to judge whether or not something is isolated. To check whether an enclave is present, open the DevTools window (Ctrl+Shift+I) and look at the elements tab. If an element is isolated, it should appear in a `<web-enclave>` tag. Otherwise, if the attack was successful, the element will be surrounded by `<div>` tags.

<p align="center"><img src="imgs/web_2.png"></p>

Finally, `test_networks/webencalve_attacks/node_server_3` contains 5 enclaves to demonstrate the Reference Hash Modification attack. For this, we precomputed each hash and added it to the `test_extensions/WebEnclave_attacks/reference_hash_modification` extension already. In order to attack different enclaves in the page, uncomment the corresponding rule in the extension's background script and update the enclave list index in `race.js` to reflect the new target element in the page.

<p align="center"><img src="imgs/web_4.png"></p>

<p align="center"><img src="imgs/web_5.png"></p>


## Test Extensions Summary

We include several test extensions demonstrating different DoH concepts. We describe each extension in more detail throughout the README; however, here we provide a quick summary of all the extensions included in this repository.

- `Antispoofing/baseline_update` - An empty extension with the same `key` as `Antispoofing/Spoofing_baseline_extension`. This extension acts like an update to spoofing_baseline to demonstrate that unpacked extensions can still have matching IDs to preserve update functionality
- `Antispoofing/spoofed_extension` - An extension that attempts to spoof the ID of a legitimate extension. By default, we targeted NordPass Password Manager & Digital Vault. This extension demonstrates that an unpacked extension cannot spoof published extension IDs
- `Antispoofing/Spoofing_baseline_extension` - A simple unpacked extension with a `key` manifest entry. Used to demonstrate that unpacked extensions can still overwrite other unpacked extensions, preserving update functionality, along with `Antispoofing/baseline_update`.
- `decNetReq_testing` - An extension to demonstrate that the `DeclarativeNetRequest` API cannot interfere with DoH's `ExtKeys` header.
- `Net_Service_timers/completed` - A simple extension that registers a `WebRequest.OnCompleted` listener to enable evaluation of the OnComplete event router
- `Net_Service_timers/headers_received` - A simple extension that registers a `WebRequest.OnHeadersReceived` listener to enable evaluation of the OnHeadersReceived event router
- `Net_Service_timers/response_started` - A simple extension that registers a `WebRequest.OnResponseStarted` listener to enable evaluation of the OnResponseStarted event router
- `observer` - an extension that registers a listener for all three target event routers. This extension demonstrates that the `ExtKeys` header is not visible to other extensions in the browser
- `page_timer` - This is the primary extension used to evaluate DoH's performance impact on extensions\page load times.
- `reloader` - An auxiliary extension that automates reloading a webpage to automate DoH's evaluation
- `WebEnclave_attacks/conditional_replace` - The Conditional Replace extension described in Section 3.2 of the paper
- `WebEnclave_attacks/delayed_replace` - The Delayed Replace extension described in Section 3.2 of the paper
- `WebEnclave_attacks/reference_hash_modification` - The Reference Hash Modification extension described in Section 3.2 of the paper
- `WebEnclave_attacks/sequential_replace` - The Sequential Replace extension described in Section 3.2 of the paper
- `web_enclave_timer` - A modified version of the page_timer extension to evaluate the performance of WebEnclave-enabled pages. As such, the extension works alongside WebEnclave to determine when the enclave has loaded and records the results.

## Test Networks Summary

In this section, we provide a summary of the test networks included within this repository.

### demo_website

This network contains test servers that emulate banking websites. These sites are configured with user authentication to provide a more realistic demonstration/test environment for DoH.  We also use this network to evaluate WebEnclave, as discussed in Section 6.4 of the paper. These servers come with a preconfigured database of sample users and bank accounts. You can log into the server using the "demo" account with the password "pass". The Demo Website network uses the 172.22.0.0/16 IP range, and its servers are as follows: 

- DoH_server - (172.22.0.5) This bank server uses both WebEnclave and DoH to protect its login prompt as well as the user's account information. To properly access the site, you will need to have `WebEnclave_DoH` loaded in the browser.
- enclave_server - (172.22.0.4) This bank server uses WebEnclave alone to protect its login prompt and account information. To properly access the site, you will need either `WebEnclave` or `WebEnclave_V3` to be present in the browser.
- mysql_db - The user database used by each bank server. Contains a unique database per site to prevent the test sites from accidentally interfering with each other.
- standard_server - (172.22.0.3) This is the baseline bank server without any additional security controls. 

To use this network, simply navigate to the `test_networks/demo_website` directory and run: 

    sudo docker compose build
    sudo docker compose up

### DoH_test_network/Evaluation_network

This network was the main network used to evaluate DoH runtime impacts. As such, the network contains several test sites exploring different aspects of DoH's design. While we describe each server's purpose, we leave the discussion on how to configure each site for the [Testing DoH](#testing-doh) section. These servers are as follows:

- multiple_element_sites/text_1_element - A web server with a single 100-byte DoH-protected element to evaluate DoH performance impacts on extensions
- multiple_element_sites/text_10_element - A web server with 10 100-byte DoH-protected elements to evaluate DoH performance impacts on extensions
- multiple_element_sites/text_100_element - A web server with 100 100-byte DoH-protected elements to evaluate DoH performance impacts on extensions
- multiple_element_sites/text_1000_element - A web server with 1000 100-byte DoH-protected elements to evaluate DoH performance impacts on extensions
- server_side/multiple_ext - A configurable website to test how the number of DoH-protected extensions impacts server performance. Supports 1, 10, 100, and 1000 extensions
- server_side/single_ext - A configurable website to test how the number of DoH-protected elements for a single extension impacts server performance. Supports 1, 10, 100, and 1000 elements
- single_element_sites/text_1KB - A test server with a single 1 kilobyte protected element to evaluate how the size of DoH-protected data impacts system performance
- single_element_sites/text_1MB - A test server with a single 1 megabyte protected element to evaluate how the size of DoH-protected data impacts system performance
- single_element_sites/text_10KB - A test server with a single 10 kilobyte protected element to evaluate how the size of DoH-protected data impacts system performance
- single_element_sites/text_100B - A test server with a single 100 byte protected element to evaluate how the size of DoH-protected data impacts system performance
- single_element_sites/text_100KB - A test server with a single 100 kilobyte protected element to evaluate how the size of DoH-protected data impacts system performance

Despite all the servers available, to minimize interference during testing, the Evaluation network only loads a single server at a time. All servers can be reached at https://172.24.0.2. To choose which test server to run, you simply need to update the `context:` line in the docker-compose.yaml to point to the desired directory. To run the evaluation network, open a terminal and run:

    sudo docker compose build
    sudo docker compose up

### DoH_test_network/POC_network 

 For the most part, this network serves as a simple demo network that shows different DoH-enabled server configurations. This network inspired the actual test servers used for DoH evaluation as part of the Evaluation network. While most servers within this network are just for show, the decNetReq_test_server is used to demonstrate how the DeclarativeNetRequest API cannot modify the `ExtKeys` header. The POC network uses the 172.21.0.0/16 IP range, and its servers are as follows:

 - decNetRe_test_server - (172.21.0.7) A simple server that sends a mock ExtKeys header. This server is used to test DoH's DeclarativeNetRequest defenses
 - server_1 - (172.21.0.2) A test website with a single DoH-protected page element. This site simply demonstrates DoH's basic functionality
 - server_2 - (172.21.0.3) A test website with a single large DoH-protected page element. This site was the initial exploration into how data size impacted DoH performance
 - server_3 - (172.21.0.4) A test website with multiple DoH-protected elements. This site explored how multiple elements impacted DoH performance
 - server_4 - (172.21.0.5) A test website with a single DoH-protected iframe. This iframe was used to embed a video on the page. This site explored how protecting heavier HTML elements could impact DoH performance.

 To use this network, simply navigate to the `test_networks/DoH_test_network/POC_network` directory and run: 

    sudo docker compose build
    sudo docker compose up

 ### webenclave_attacks

 The WebEnclave Attacks network is the network used for our WebEnclave PoC attacks discussed in Section 3.2 of the paper. As such, the network contains several WebEnclave-enabled servers for testing. The WebEnclave Attacks network uses the 172.20.0.0/16 IP range, and contains the following servers:

 - mysql_db - A prepopulated user database for the realistic_server server
 - node_server - (172.20.0.2) A simple webpage with an arbitrary number of enclaves. This server allows us to test each attack discussed against different numbers of enclaves to see how they impact the attack's success
 - node_server_2 - (172.20.0.3) A simple webpage with a single arbitrarily large enclave. This server enables testing of how the size of an enclave affects attack performance
 - node_server_3 - (172.20.0.4) A simple webpage with 5 enclaves. This server was a more static configuration to allow for the testing of the Reference Hash Modification attack discussed in the paper
 - realistic_server - (172.20.0.6) A copy of the enclave_server from the demo_website. This server demonstrates the attacks against a more realistic environment, highlighting their potential harm

 To use this network, simply navigate to the `test_networks/webenclave_attacks` directory and run: 

    sudo docker compose build
    sudo docker compose up
    
