<script lang="ts">
	import Header from "#lib/components/layout/Header.svelte";
	import { t } from "#lib/lang/index";

	let { children } = $props();
</script>

<div class="flex min-h-screen flex-col">
	<Header label={$t("onboarding.guided_setup")} />
	<div class="mt-16 h-[calc(100vh-4rem)]">
		{@render children()}
	</div>
</div>
