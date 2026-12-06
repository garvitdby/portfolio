---
title: 'Image Super-Resolution: From Interpolation to GANs'
date: '2024-05-16'
summary: 'How image super-resolution works, from nearest-neighbor and bicubic interpolation to SRGAN and ESRGAN, and where each one falls short.'
thumbnail: './image-super-resolution.png'
thumbnailAlt: 'The same small picture of a sun over hills upscaled three ways: blocky nearest-neighbor, blurry bilinear and a sharp GAN-style result.'
---

## Why super-resolution matters

Many images are captured at a lower resolution than we need. Camera sensors, storage limits and compression all remove detail, and an image that looked fine at its original size turns soft or blocky when enlarged.

Image super-resolution (SR) is the task of building a high-resolution (HR) image from a low-resolution (LR) one. It cannot recover information that was never captured. What it can do is estimate the missing pixels in a way that looks plausible. It is useful wherever detail matters:

- **Medical imaging:** sharper MRI and CT scans for reading fine structures.
- **Satellite imagery:** clearer views of roads, buildings and land use.
- **Surveillance:** more legible faces, number plates and objects in low-quality footage.
- **Film and photo restoration:** older material upscaled for modern screens.

There are two broad families of SR methods. Classic interpolation fills in pixels with fixed formulas. Learning-based methods, such as GANs, learn from data what high-resolution detail should look like.

## Interpolation: fast and predictable

Interpolation estimates each new pixel from the pixels around it. It needs no training and runs almost instantly, which is why it is still the default in most image editors.

**Nearest-neighbor** copies the value of the closest original pixel. It is the simplest and fastest method, but edges turn into visible blocks, especially at large scale factors.

**Bilinear** takes a weighted average of the four nearest pixels. Each weight depends on how close the new pixel sits to that neighbor. The result is smoother than nearest-neighbor, but fine detail and sharp edges blur.

![Bilinear interpolation: the value at point (x, y) is a weighted sum of the four surrounding pixels, each weighted by the area of the opposite rectangle.](./bilinear-interpolation.png)

<p class="credit">Bilinear interpolation visualisation by Cmglee, <a href="https://commons.wikimedia.org/wiki/File:Bilinear_interpolation_visualisation.svg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></p>

**Bicubic** looks at sixteen surrounding pixels and fits cubic curves through them. It keeps edges better than bilinear and is the usual choice for good-quality resizing. It can still blur fine texture and may add faint halos around high-contrast edges.

| | Nearest-neighbor | Bilinear | Bicubic |
|---|---|---|---|
| How it works | Copies the nearest pixel | Weighted average of the 4 nearest pixels | Cubic fit over the 16 nearest pixels |
| Quality | Blocky, especially when scaling up | Smoother, but blurry | Sharpest of the three, slight halos possible |
| Compute cost | Lowest | Moderate | Highest |
| Typical use | When speed matters more than quality | General resizing | Photo editing and high-quality resizing |

All three share the same limit. They can only blend pixels that already exist, so they never add new detail.

## SRGAN: learning what detail looks like

SRGAN (Ledig et al., 2017) was one of the first methods to produce photo-realistic results at 4× upscaling. It is built on a generative adversarial network (GAN), in which two networks are trained against each other.

- **The generator** takes the LR image and outputs an HR image. In SRGAN it is a deep residual network that upsamples with sub-pixel convolution layers (Shi et al., 2016).
- **The discriminator** sees real HR photos and generated ones, and learns to tell them apart.

As training goes on, the generator gets better at producing images the discriminator accepts as real.

The key idea is the loss function. Earlier networks minimised pixel-wise error:

```text
l_MSE = 1 / (r² · W · H) · Σx Σy ( I_HR(x, y) − G(I_LR)(x, y) )²
```

Here r is the scale factor, W and H are the width and height of the LR image, I_HR is the real image and G(I_LR) is the generator's output. Minimising this error gives a high PSNR score, but the images look smooth, because averaging many possible textures produces a blur.

SRGAN instead measures the error in the feature space of a pre-trained VGG network, which compares structure and texture rather than raw pixels. It then adds an adversarial term that rewards images the discriminator cannot tell from real ones:

```text
perceptual loss = VGG content loss + 10⁻³ · adversarial loss
```

The result has lower PSNR than a pixel-loss model, yet people rate it as much more realistic. Textures such as hair, fabric and foliage look sharp instead of painted. The trade-off is that a GAN can also invent detail that was not in the scene, and sometimes adds visible artifacts.

## ESRGAN: the enhanced version

ESRGAN (Wang et al., 2018) keeps the same framework and improves three parts of it:

1. **A stronger generator.** The residual blocks become Residual-in-Residual Dense Blocks (RRDB), which pass features through more connections, and batch normalisation is removed, as EDSR (Lim et al., 2017) had done before. Batch normalisation tends to cause artifacts in SR networks.
2. **A relativistic discriminator.** Instead of asking "is this image real?", the discriminator asks "is the real image more realistic than the generated one?" (Jolicoeur-Martineau, 2018). This gives the generator a more useful training signal.
3. **A better perceptual loss.** VGG features are compared before the activation layer rather than after. Those features carry more information, which gives sharper edges and more consistent brightness.

ESRGAN won first place in the PIRM2018-SR Challenge.

| | SRGAN | ESRGAN |
|---|---|---|
| Generator | Residual blocks with batch normalisation | RRDB blocks, no batch normalisation |
| Discriminator | Standard: real or fake | Relativistic: is the real image more realistic than the fake one |
| Loss | VGG content loss + adversarial loss | VGG features before activation + relativistic adversarial loss + L1 pixel loss |
| Training data | Paired LR and HR images | Paired LR and HR images |
| Result | Sharp, realistic textures, occasional artifacts | Finer textures, fewer artifacts |

## Where it's heading

Since ESRGAN, research has focused on three directions:

- **Attention** (RCAN, Zhang et al., 2018), which helps networks focus on the most informative features.
- **Real-world degradation** (Real-ESRGAN, Wang et al., 2021), which trains on blur, noise and compression rather than clean downscaling.
- **Diffusion models** (SR3, Saharia et al., 2021), which build detail through many small refinement steps.

The core trade-off stays the same. Interpolation is fast and faithful but soft. GAN-based methods look real but can invent detail. The right choice depends on whether the image needs to be accurate, like a medical scan, or simply look good, like a restored film.

## References

1. Ledig, C., Theis, L., Huszár, F., Caballero, J., Cunningham, A., Acosta, A., Aitken, A., Tejani, A., Totz, J., Wang, Z., & Shi, W. (2017). [Photo-Realistic Single Image Super-Resolution Using a Generative Adversarial Network](https://arxiv.org/abs/1609.04802). CVPR 2017.
2. Wang, X., Yu, K., Wu, S., Gu, J., Liu, Y., Dong, C., Loy, C. C., Qiao, Y., & Tang, X. (2018). [ESRGAN: Enhanced Super-Resolution Generative Adversarial Networks](https://arxiv.org/abs/1809.00219). ECCV 2018 Workshops.
3. Shi, W., Caballero, J., Huszár, F., Totz, J., Aitken, A. P., Bishop, R., Rueckert, D., & Wang, Z. (2016). [Real-Time Single Image and Video Super-Resolution Using an Efficient Sub-Pixel Convolutional Neural Network](https://arxiv.org/abs/1609.05158). CVPR 2016.
4. Lim, B., Son, S., Kim, H., Nah, S., & Lee, K. M. (2017). [Enhanced Deep Residual Networks for Single Image Super-Resolution](https://arxiv.org/abs/1707.02921). CVPR 2017 Workshops.
5. Jolicoeur-Martineau, A. (2018). [The Relativistic Discriminator: A Key Element Missing from Standard GAN](https://arxiv.org/abs/1807.00734). arXiv:1807.00734.
6. Zhang, Y., Li, K., Li, K., Wang, L., Zhong, B., & Fu, Y. (2018). [Image Super-Resolution Using Very Deep Residual Channel Attention Networks](https://arxiv.org/abs/1807.02758). ECCV 2018.
7. Wang, X., Xie, L., Dong, C., & Shan, Y. (2021). [Real-ESRGAN: Training Real-World Blind Super-Resolution with Pure Synthetic Data](https://arxiv.org/abs/2107.10833). arXiv:2107.10833.
8. Saharia, C., Ho, J., Chan, W., Salimans, T., Fleet, D. J., & Norouzi, M. (2021). [Image Super-Resolution via Iterative Refinement](https://arxiv.org/abs/2104.07636). arXiv:2104.07636.
