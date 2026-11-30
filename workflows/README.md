# Flux 3 에셋 생성 기준 워크플

`flux3_asset_25steps.json` — 이 프로젝트의 Flux 3 이미지 에셋 생성 시 사용하는 기준 워크플입니다.

## 사용법

1. `flux3_asset_25steps.json`을 ComfyUI에 불러옵니다.
2. 노드 `18:17` (Text / User Prompt)에 프롬프트를 넣습니다.
3. 나머지 설정은 변경하지 않고 실행합니다.

## 고정 설정값

| 항목 | 값 |
|---|---|
| 모델 | `flux3-image-klein-base-nvfp4.safetensors` (base / 비증류) |
| 텍스트 인코더 | `qwen3vl_4b_int8_convrot.safetensors` (type: `flux3`) |
| 업샘플러 | `qwen3.5_9b_flux3_prompt_upsampler_w4a8.safetensors` — **사용 안 함** (`18:16` 스위치 `false`) |
| VAE | `flux2-vae.safetensors` |
| steps | **25** (실용 최저선. 15/20은 디테일 부족, 35/50은 체감 이득 미미) |
| cfg | 3.5 (base 모델 권장값) |
| sampler / scheduler | `euler` / `simple` |
| denoise | 1 |
| 해상도 | 1024×1024 (1:1, 1MP) |

- 네거티브 프롬프트(`18:5`)는 프로젝트 공용 값이 미리 들어 있습니다.
- 시드는 실행할 때마다 지정합니다.

## 참고

- 50스텝이 공식 권장값이지만, 같은 시드 비교에서 25스텝과 품질 차이가 거의 없어 25를 기준으로 정했습니다.
- 프롬프트 업샘플러를 켜면 원문이 확장되므로, 주어진 프롬프트를 그대로 써야 할 때는 반드시 끄세요.
