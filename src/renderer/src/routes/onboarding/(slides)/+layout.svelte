<script lang="ts">
	import { goto } from "$app/navigation";
	import { page } from "$app/state";
	import Header from "#lib/components/layout/Header.svelte";
	import { t } from "#lib/lang/index";
	import { applicableSteps, firstStepPath, onboardingContext, type OnboardingContext } from "#lib/onboarding/steps";

	let { children } = $props();

	$effect(() => {
		const context: OnboardingContext = $onboardingContext;
		const path = page.url.pathname.replace(/\/+$/, "");
		if (!applicableSteps(context).some((step) => step.path === path)) {
			void goto(firstStepPath(context), { replaceState: true });
		}
	});
</script>

<div class="flex min-h-screen flex-col">
	<Header label={$t("onboarding.guided_setup")} />
	<div class="mt-16 h-[calc(100vh-4rem)]">
		{@render children()}
	</div>
</div>
