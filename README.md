# dsh-blender-gltf-draco-doctor

Zero-token Blender glTF 2.0 & Draco asset pipeline auditor: flags disabled Draco compression or unapplied modifiers, destructive low Draco quantization bits, insecure http:// or GLTF_SEPARATE raw exports, undeclared required extensions or non-Y-up exports, and camera/light/unused-image bloat.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `blender_gltf_draco_doctor_scan`: Scan Blender Python export scripts and .gltf manifests for disabled Draco/apply, low quantization bits, insecure/separate URIs, undeclared extensions/Y-up, and editor bloat.
- `blender_gltf_draco_doctor_generate_exporter`: Generate optimized Blender GLB+Draco exporter from 'assetName=hero_prop posBits=14 normalBits=10 uvBits=12 imageFormat=WEBP'.

## Develop

```bash
npm run check
```

## License

MIT
