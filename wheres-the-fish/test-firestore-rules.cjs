const fs = require("node:fs");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");
const { doc, setDoc, getDoc, deleteDoc } = require("firebase/firestore");

async function main() {
  const env = await initializeTestEnvironment({
    projectId: "wheresthefish-c0f1b",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: fs.readFileSync("firestore.rules", "utf8"),
    },
  });

  try {
    const a = env.authenticatedContext("rules-test-a").firestore();
    const b = env.authenticatedContext("rules-test-b").firestore();
    const guest = env.unauthenticatedContext().firestore();
    const id = Date.now();

    await assertSucceeds(
      setDoc(doc(a, "users", "rules-test-a"), {
        displayName: "Test A",
        email: "test-a@example.invalid",
        units: "metric",
        createdAt: new Date(),
      })
    );
    await assertFails(getDoc(doc(b, "users", "rules-test-a")));

    const spotId = `rules-spot-${id}`;
    await assertSucceeds(
      setDoc(doc(a, "spots", spotId), {
        ownerId: "rules-test-a",
        name: "Testno mesto",
        visibility: "private",
      })
    );
    await assertSucceeds(getDoc(doc(a, "spots", spotId)));
    await assertFails(getDoc(doc(b, "spots", spotId)));
    await assertFails(getDoc(doc(guest, "spots", spotId)));

    await assertFails(
      setDoc(doc(b, "spots", `rules-forged-${id}`), {
        ownerId: "rules-test-a",
        visibility: "private",
      })
    );

    const outingId = `rules-outing-${id}`;
    await assertSucceeds(
      setDoc(doc(a, "outings", outingId), {
        ownerId: "rules-test-a",
        spotId,
      })
    );
    await assertFails(getDoc(doc(b, "outings", outingId)));
    await assertFails(
      setDoc(doc(b, "outings", `rules-other-outing-${id}`), {
        ownerId: "rules-test-b",
        spotId,
      })
    );

    await assertSucceeds(getDoc(doc(a, "species", "orada")));
    await assertFails(
      setDoc(doc(a, "species", "orada"), {
        name: "Orada",
        isDentex: false,
      })
    );
    const photoData = {
      ownerId: "rules-test-a",
      kind: "spots",
      recordId: spotId,
      contentType: "image/jpeg",
      imageBase64: "dGVzdA==",
    };
    const photoRef = doc(a, "photoBlobs", `rules-photo-${id}`);

    await assertSucceeds(setDoc(photoRef, photoData));
    await assertSucceeds(getDoc(photoRef));
    await assertFails(getDoc(doc(b, "photoBlobs", photoRef.id)));
    await assertFails(getDoc(doc(guest, "photoBlobs", photoRef.id)));

    await assertFails(
      setDoc(doc(b, "photoBlobs", `rules-forged-photo-${id}`), {
        ...photoData,
        ownerId: "rules-test-b",
      })
    );
    await assertFails(
      setDoc(doc(a, "photoBlobs", `rules-missing-parent-${id}`), {
        ...photoData,
        recordId: `missing-${id}`,
      })
    );
    await assertFails(
      setDoc(doc(a, "photoBlobs", `rules-large-photo-${id}`), {
        ...photoData,
        imageBase64: "x".repeat(450001),
      })
    );
    await assertFails(setDoc(photoRef, { ...photoData, imageBase64: "other" }));
    await assertSucceeds(deleteDoc(photoRef));

    const outingPhotoRef = doc(a, "photoBlobs", `rules-outing-photo-${id}`);
    await assertSucceeds(
      setDoc(outingPhotoRef, { ...photoData, kind: "outings", recordId: outingId })
    );
    await assertSucceeds(deleteDoc(outingPhotoRef));
    console.log("Vseh 23 preverjanj pravil je uspelo.");
  } finally {
    await env.cleanup();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});