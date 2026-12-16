const fs = require("node:fs");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} = require("@firebase/rules-unit-testing");
const {
  ref,
  uploadBytes,
  getMetadata,
  deleteObject,
} = require("firebase/storage");

async function main() {
  const env = await initializeTestEnvironment({
    projectId: "wheresthefish-c0f1b",
    storage: {
      host: "127.0.0.1",
      port: 9199,
      rules: fs.readFileSync("storage.rules", "utf8"),
    },
  });

  try {
    const bucket = "gs://wheresthefish-c0f1b.firebasestorage.app";
    const owner = env.authenticatedContext("rules-storage-a").storage(bucket);
    const other = env.authenticatedContext("rules-storage-b").storage(bucket);
    const guest = env.unauthenticatedContext().storage(bucket);

    const folder = `users/rules-storage-a/spots/test-${Date.now()}`;
    const path = `${folder}/photo.jpg`;
    const image = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
    const imageMetadata = { contentType: "image/jpeg" };

    await assertSucceeds(uploadBytes(ref(owner, path), image, imageMetadata));
    await assertSucceeds(getMetadata(ref(owner, path)));

    await assertFails(getMetadata(ref(other, path)));
    await assertFails(getMetadata(ref(guest, path)));
    await assertFails(deleteObject(ref(other, path)));
    await assertFails(uploadBytes(ref(other, path), image, imageMetadata));

    await assertFails(
      uploadBytes(ref(owner, `${folder}/text.txt`), image, {
        contentType: "text/plain",
      })
    );
    await assertFails(
      uploadBytes(
        ref(owner, `users/rules-storage-a/profile/test/photo.jpg`),
        image,
        imageMetadata
      )
    );
    await assertFails(
      uploadBytes(
        ref(owner, `${folder}/large.jpg`),
        new Uint8Array(10 * 1024 * 1024 + 1),
        imageMetadata
      )
    );

    await assertSucceeds(deleteObject(ref(owner, path)));
    console.log("Vseh 10 preverjanj Storage pravil je uspelo.");
  } finally {
    await env.cleanup();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});