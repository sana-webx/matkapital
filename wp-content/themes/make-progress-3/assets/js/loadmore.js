jQuery(function($){  
	$('.load-more-posts').on("click", function(){
 
		var button = $(this),
		    data = {
			'action': 'loadmore',
			'query': ajax_loadmore_params.posts,  
			'page' : ajax_loadmore_params.current_page
		};
 
		$.ajax({  
			url : ajax_loadmore_params.ajaxurl,  
			data : data,
			type : 'POST',
			beforeSend : function ( xhr ) {
				button.text('Загрузка...');  
			},
			success : function( data ){
				if( data ) { 
					button.text( 'Загрузить еще' ).prev().after(data);  
					ajax_loadmore_params.current_page++;
 
					if ( ajax_loadmore_params.current_page == ajax_loadmore_params.max_page ) 
					button.remove(); // if last page, remove the button
  
				} else {
					button.remove(); // if no data, remove the button as well
				}
			}
		});
	});
});